"""Фоновые задачи: поиск/проверка/скачивание выполняются внутренним runner'ом в подпроцессе.

Режим без аккаунтов: одна активная задача на сервер (max_jobs=1).
Режим с аккаунтами: общий JobManager на сервер, по одной задаче на пользователя и
глобальный потолок max_jobs (LITAGENT_MAX_JOBS); у каждой задачи свой cwd (каталог
пользователя) и квота. Лог стримится в UI; отмена — SIGINT (скачанное сохраняется).
"""
from __future__ import annotations

import datetime
import json
import os
import signal
import subprocess
import sys
import threading
from pathlib import Path


class ApiError(Exception):
    def __init__(self, code: int, message: str):
        super().__init__(message)
        self.code, self.message = code, message


class Job:
    def __init__(self, jid: str, kind: str, argv: list[str], title: str, params: dict | None = None,
                 cwd: Path | None = None, user_id: str | None = None, quota_bytes: int | None = None,
                 email: str | None = None):
        self.id, self.kind, self.argv, self.title = jid, kind, argv, title
        self.params = params or {}                       # форма запуска: пишется в run.json при старте CLI
        self.cwd = Path(cwd) if cwd else Path.cwd()
        self.user_id = user_id
        self.quota_bytes = quota_bytes                   # None — без лимита
        self.email = email                               # почта аккаунта для runner'а (режим аккаунтов)
        self.started = datetime.datetime.now().isoformat(timespec="seconds")
        self.started_ms = int(datetime.datetime.now().timestamp() * 1000)
        self.finished: str | None = None
        self.finished_ms: int | None = None
        self.state = "running"                     # running | done | error | cancelled
        self.exit_code: int | None = None
        self.lines: list[str] = []
        self.run_dir: str | None = None
        self.cancel_requested = False
        self.proc: subprocess.Popen | None = None

    def summary(self) -> dict:
        return {"id": self.id, "kind": self.kind, "title": self.title, "state": self.state,
                "started": self.started, "finished": self.finished, "exit_code": self.exit_code,
                "started_ms": self.started_ms, "finished_ms": self.finished_ms,
                "run_id": Path(self.run_dir).name if self.run_dir else None,
                "user_id": self.user_id}


class JobManager:
    """Общий менеджер задач. Одна задача на пользователя; глобально не больше max_jobs."""

    def __init__(self, cwd: Path | None = None, max_jobs: int = 1):
        self.cwd = Path(cwd) if cwd else Path.cwd()
        self.max_jobs = max(1, int(max_jobs))
        self.lock = threading.Lock()
        self.current: Job | None = None              # последняя запущенная (для legacy /api/state.job)
        self.history: list[Job] = []

    def _running(self) -> list[Job]:
        return [j for j in self.history if j.state == "running"]

    def start(self, kind: str, argv: list[str], title: str, params: dict | None = None,
              user_id: str | None = None, cwd: Path | None = None, quota_bytes: int | None = None,
              email: str | None = None) -> Job:
        with self.lock:
            running = self._running()
            if user_id is not None and any(j.user_id == user_id for j in running):
                raise ApiError(409, "У вас уже идёт задача — дождитесь окончания или отмените её.")
            if len(running) >= self.max_jobs:
                if self.max_jobs == 1 and running:
                    raise ApiError(409, f"Уже идёт задача «{running[0].title}» — дождитесь окончания или отмените её.")
                raise ApiError(409, f"Сервер занят ({len(running)} задач одновременно) — попробуйте чуть позже.")
            job = Job(datetime.datetime.now().strftime("%H%M%S-") + str(len(self.history)), kind, argv, title,
                      params, cwd=cwd or self.cwd, user_id=user_id, quota_bytes=quota_bytes, email=email)
            self.current = job
            self.history.append(job)
            self.history = self.history[-60:]
        threading.Thread(target=self._run, args=(job,), daemon=True, name=f"job-{job.id}").start()
        return job

    def _run(self, job: Job) -> None:
        env = dict(os.environ)
        # runner запускается из каталога данных — добавляем корень приложения в PYTHONPATH
        root = str(Path(__file__).resolve().parent.parent)
        env["PYTHONPATH"] = root + os.pathsep + env.get("PYTHONPATH", "")
        if job.email:
            env["LITAGENT_EMAIL"] = job.email              # в режиме аккаунтов почта берётся из аккаунта
        if job.params:                                 # форма поиска -> run.json процесса (даже при отмене)
            env["LITAGENT_WEB_PARAMS"] = json.dumps(job.params, ensure_ascii=False)
        if job.quota_bytes is not None:
            env["LITAGENT_QUOTA_BYTES"] = str(job.quota_bytes)
        try:
            proc = subprocess.Popen(job.argv, cwd=str(job.cwd), stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                    text=True, encoding="utf-8", errors="replace", env=env)
        except OSError as e:
            with self.lock:
                job.lines.append(f"Не удалось запустить: {e}")
                job.state, job.exit_code = "error", -1
                job.finished = datetime.datetime.now().isoformat(timespec="seconds")
                job.finished_ms = int(datetime.datetime.now().timestamp() * 1000)
            return
        job.proc = proc
        if job.cancel_requested:                     # отмена пришла раньше, чем процесс успел стартовать
            self._interrupt(proc)
        assert proc.stdout is not None
        for line in proc.stdout:
            line = line.rstrip("\n")
            with self.lock:
                job.lines.append(line)
                if "отчёт запуска: " in line:
                    job.run_dir = line.split("отчёт запуска: ", 1)[1].strip()
        proc.stdout.close()
        proc.wait()
        with self.lock:
            job.exit_code = proc.returncode
            job.state = "cancelled" if job.cancel_requested else ("done" if proc.returncode == 0 else "error")
            job.finished = datetime.datetime.now().isoformat(timespec="seconds")
            job.finished_ms = int(datetime.datetime.now().timestamp() * 1000)

    def get(self, jid: str, user_id: str | None = None) -> Job:
        with self.lock:
            for j in reversed(self.history):
                if j.id == jid:
                    if user_id is not None and j.user_id != user_id:
                        raise ApiError(404, f"Нет задачи {jid}")
                    return j
        raise ApiError(404, f"Нет задачи {jid}")

    def list_jobs(self, user_id: str | None = None) -> list[Job]:
        with self.lock:
            js = [j for j in reversed(self.history) if user_id is None or j.user_id == user_id]
            return js

    def cancel(self, jid: str, user_id: str | None = None) -> Job:
        job = self.get(jid, user_id)
        with self.lock:
            if job.state != "running":
                raise ApiError(409, "Задача уже завершилась.")
            job.cancel_requested = True
            proc = job.proc
        if proc:
            self._interrupt(proc)                    # если процесса ещё нет — _run прервёт его сам после старта
        return job

    @staticmethod
    def _interrupt(proc: subprocess.Popen) -> None:
        try:
            proc.send_signal(signal.SIGINT)          # CLI корректно обрабатывает KeyboardInterrupt
        except OSError:
            pass

        def hard_stop():
            if proc.poll() is None:
                proc.terminate()
        threading.Timer(6.0, hard_stop).start()

    def snapshot(self, job: Job, since: int = 0) -> dict:
        with self.lock:
            return {**job.summary(), "total": len(job.lines), "lines": job.lines[since:],
                    "cancel_requested": job.cancel_requested}
