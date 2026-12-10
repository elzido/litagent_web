"""Фоновые задачи: поиск/проверка/скачивание выполняются внутренним runner'ом в подпроцессе.

Одна активная задача за раз; лог стримится в UI; отмена — SIGINT (скачанное сохраняется).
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
    def __init__(self, jid: str, kind: str, argv: list[str], title: str, params: dict | None = None):
        self.id, self.kind, self.argv, self.title = jid, kind, argv, title
        self.params = params or {}                       # форма запуска: пишется в run.json при старте CLI
        self.started = datetime.datetime.now().isoformat(timespec="seconds")
        self.finished: str | None = None
        self.state = "running"                     # running | done | error | cancelled
        self.exit_code: int | None = None
        self.lines: list[str] = []
        self.run_dir: str | None = None
        self.cancel_requested = False
        self.proc: subprocess.Popen | None = None

    def summary(self) -> dict:
        return {"id": self.id, "kind": self.kind, "title": self.title, "state": self.state,
                "started": self.started, "finished": self.finished, "exit_code": self.exit_code,
                "run_id": Path(self.run_dir).name if self.run_dir else None}


class JobManager:
    """Одна активная задача за раз: библиотека и index.json не рассчитаны на параллельные запуски."""

    def __init__(self, cwd: Path):
        self.cwd = cwd
        self.lock = threading.Lock()
        self.current: Job | None = None
        self.history: list[Job] = []

    def start(self, kind: str, argv: list[str], title: str, params: dict | None = None) -> Job:
        with self.lock:
            if self.current and self.current.state == "running":
                raise ApiError(409, f"Уже идёт задача «{self.current.title}» — дождитесь окончания или отмените её.")
            job = Job(datetime.datetime.now().strftime("%H%M%S-") + str(len(self.history)), kind, argv, title, params)
            self.current = job
            self.history.append(job)
            self.history = self.history[-30:]
        threading.Thread(target=self._run, args=(job,), daemon=True, name=f"job-{job.id}").start()
        return job

    def _run(self, job: Job) -> None:
        env = dict(os.environ)
        # runner запускается из каталога данных — добавляем корень приложения в PYTHONPATH
        root = str(Path(__file__).resolve().parent.parent)
        env["PYTHONPATH"] = root + os.pathsep + env.get("PYTHONPATH", "")
        if job.params:                                 # форма поиска -> run.json процесса (даже при отмене)
            env["LITAGENT_WEB_PARAMS"] = json.dumps(job.params, ensure_ascii=False)
        try:
            proc = subprocess.Popen(job.argv, cwd=self.cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                    text=True, encoding="utf-8", errors="replace", env=env)
        except OSError as e:
            with self.lock:
                job.lines.append(f"Не удалось запустить: {e}")
                job.state, job.exit_code = "error", -1
                job.finished = datetime.datetime.now().isoformat(timespec="seconds")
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

    def get(self, jid: str) -> Job:
        with self.lock:
            for j in reversed(self.history):
                if j.id == jid:
                    return j
        raise ApiError(404, f"Нет задачи {jid}")

    def cancel(self, jid: str) -> Job:
        job = self.get(jid)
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
