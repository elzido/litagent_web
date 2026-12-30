"""Офлайн-тесты веб-интерфейса (сеть не нужна). Запуск: python -m unittest discover -s tests -v"""
import copy
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import tomllib
import unittest
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from unittest import mock

import uvicorn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core import config as cli                                     # noqa: E402
from core.http import PoliteClient                              # noqa: E402
from core.models import Record                                  # noqa: E402
from core.policy import Policy                                 # noqa: E402
from core.store import Library                                  # noqa: E402
from server import ApiError, Job, JobManager, WebApp, create_app        # noqa: E402
from server.state import build_search_argv                         # noqa: E402
from server.config import dump_toml, validate_config               # noqa: E402

PDF = b"%PDF-1.4\n" + b"x" * 500


class Tmp(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.cwd = Path(self.tmp.name)
        self.app = WebApp(cwd=self.cwd)

    def tearDown(self):
        self.tmp.cleanup()

    def write_index(self):
        lib = self.cwd / "library"
        (lib / "pdf" / "pubmed").mkdir(parents=True, exist_ok=True)
        (lib / "pdf" / "pubmed" / "Smith_2022_Test_1a2b3c4d.pdf").write_bytes(PDF)
        rec = {"title": "CRISPR therapy", "authors": ["Smith J"], "year": 2022, "doi": "10.1/x",
               "sources": ["pubmed"], "file": "pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf", "status": "pdf"}
        (lib / "index.json").write_text(json.dumps({"records": {"doi:10.1/x": rec}, "aliases": {"doi:10.1/x": "doi:10.1/x"}}),
                                        encoding="utf-8")
        return lib

    def write_run(self, rid="20261122-120000"):
        d = self.cwd / "library" / "runs" / rid
        d.mkdir(parents=True, exist_ok=True)
        meta = {"run_id": rid, "mode": "manual", "started": "2026-11-22T12:00:00",
                "total_unique": 1, "downloads": {"pdf": 1, "xml": 0, "exists": 0},
                "queries": [{"source": "pubmed", "spec": "cancer", "found": 10, "fetched": 10, "kept": 1}],
                "specs": [{"label": "cancer"}], "http": {"requests": 3, "retries": 0}}
        (d / "run.json").write_text(json.dumps(meta), encoding="utf-8")
        (d / "results.csv").write_text(
            "n,status,score,year,title,authors,doi,pmid,pmcid,arxiv_id,sources,cited_by,is_oa,file,url\n"
            '1,pdf,,2022,CRISPR therapy,Smith J,10.1/x,,,,pubmed,,1,pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf,\n',
            encoding="utf-8-sig")
        return d


class TestToml(unittest.TestCase):
    def test_roundtrip(self):
        cfg = copy.deepcopy(cli.DEFAULT_CFG)
        cfg["email"] = 'a"b\\c@d.org'
        cfg["auto"]["notes"] = ["файл.tex", "путь с пробелом.md"]
        cfg["auto"]["min_score"] = 6.5
        cfg["llm"]["temperature"] = 0.35
        cfg["keys"]["gigachat_client_id"] = "01a0fd8c-0033"
        parsed = tomllib.loads(dump_toml(cfg))
        self.assertEqual(parsed, cfg)

    def test_validate_ok(self):
        data = {"email": "t@e.org", "sources": ["pubmed", "arxiv"],
                "llm": {"provider": "gigachat", "temperature": 0.3},
                "auto": {"min_score": 6.5}, "web": {"port": 9000}}
        cfg, errors = validate_config(data, ["pubmed", "arxiv", "openalex"])
        self.assertEqual(errors, {})
        self.assertEqual(cfg["llm"]["provider"], "gigachat")
        self.assertEqual(cfg["auto"]["min_score"], 6.5)
        self.assertEqual(cfg["web"]["port"], 9000)
        self.assertEqual(cfg["limit_per_source"], cli.DEFAULT_CFG["limit_per_source"])   # пропущенное поле — дефолт

    def test_validate_errors(self):
        data = {"email": "не почта", "limit_per_source": -3, "sources": ["google_scholar"],
                "llm": {"provider": "bad"}, "web": {"port": 99999}}
        _, errors = validate_config(data, ["pubmed"])
        for k in ("email", "limit_per_source", "sources", "llm.provider", "web.port"):
            self.assertIn(k, errors)

    def test_validate_null_keeps_default(self):
        cfg, errors = validate_config({"email": None, "llm": {"model": None}}, list(cli.DEFAULT_CFG["sources"]))
        self.assertEqual(errors, {})
        self.assertEqual(cfg["email"], "")
        self.assertEqual(cfg["llm"]["model"], cli.DEFAULT_CFG["llm"]["model"])


class TestArgv(Tmp):
    known = ["pubmed", "arxiv", "openalex"]
    forbidden = Policy().forbidden_sources

    def build(self, p):
        return build_search_argv(p, self.app.cfg(), self.known, self.forbidden, self.app.config_path)

    def test_manual(self):
        argv, kind, title = self.build({"mode": "manual", "topics": ["cancer; -mouse"], "sources": ["pubmed"],
                                        "year_from": 2020, "oa_only": True, "count": 5, "dry_run": True})
        self.assertEqual(kind, "manual")
        self.assertEqual(argv[:3], ["manual", "-q", "cancer; -mouse"])
        for piece in (["--sources", "pubmed"], ["--year-from", "2020"], ["--count", "5"], ["--oa-only"], ["--dry-run"]):
            self.assertIn(piece[0], argv)
            if len(piece) > 1:
                self.assertEqual(argv[argv.index(piece[0]) + 1], piece[1])
        self.assertIn("cancer", title)

    def test_manual_preset_and_save(self):
        argv, _, title = self.build({"mode": "manual", "preset": "gnn", "save_preset": "gnn2", "preset_desc": "описание"})
        self.assertIn("--preset", argv)
        self.assertIn("--save-preset", argv)
        self.assertIn("описание", argv)
        self.assertIn("gnn", title)

    def test_auto(self):
        argv, kind, _ = self.build({"mode": "auto", "goal": "найди статьи про CRISPR", "llm_filter": True,
                                    "min_score": 7, "rounds": 3, "no_llm": False})
        self.assertEqual(kind, "auto")
        self.assertEqual(argv[:2], ["auto", "найди статьи про CRISPR"])
        self.assertIn("--llm-filter", argv)
        self.assertEqual(argv[argv.index("--min-score") + 1], "7")
        self.assertEqual(argv[argv.index("--rounds") + 1], "3")
        self.assertNotIn("--no-llm", argv)

    def test_errors(self):
        with self.assertRaises(ApiError):
            self.build({"mode": "manual"})                                   # нет темы
        with self.assertRaises(ApiError):
            self.build({"mode": "auto", "goal": "  "})                       # нет цели
        with self.assertRaises(ApiError):
            self.build({"mode": "manual", "topics": ["x"], "pdf_only": True, "no_download": True})
        with self.assertRaises(ApiError):
            self.build({"mode": "manual", "topics": ["x"], "sources": ["google_scholar"]})
        with self.assertRaises(ApiError):
            self.build({"mode": "manual", "topics": ["x"], "count": 0})
        with self.assertRaises(ApiError):
            self.build({"mode": "manual", "topics": ["x"], "sources": ["nosuch"]})

    def test_unlimited_and_supplements(self):
        argv, _, _ = self.build({"mode": "manual", "topics": ["x"], "unlimited": True, "supplements": True})
        self.assertEqual(argv[argv.index("--max-downloads") + 1], "0")
        self.assertIn("--supplements", argv)
        argv, _, _ = self.build({"mode": "auto", "goal": "x", "unlimited": True})
        self.assertEqual(argv[argv.index("--max-downloads") + 1], "0")

    def test_unlimited_conflicts(self):
        for bad in ({"mode": "manual", "topics": ["x"], "unlimited": True, "no_download": True},
                    {"mode": "manual", "topics": ["x"], "unlimited": True, "max_downloads": 10},
                    {"mode": "manual", "topics": ["x"], "unlimited": True, "count": 5}):
            with self.assertRaises(ApiError):
                self.build(bad)


class TestConfigApi(Tmp):
    def test_create_and_read(self):
        self.assertFalse(self.app.config_path.exists())
        r = self.app.post_config({"email": "t@e.org", "sources": ["pubmed"], "llm": {"provider": "gigachat"}})
        self.assertTrue(self.app.config_path.exists())
        self.assertEqual(r["cfg"]["email"], "t@e.org")
        got = self.app.get_config()
        self.assertTrue(got["exists"])
        self.assertEqual(got["cfg"]["llm"]["provider"], "gigachat")
        self.assertEqual(got["cfg"]["sources"], ["pubmed"])

    def test_env_not_baked_into_file(self):
        self.app.post_config({"email": "file@e.org", "keys": {"ncbi": "filekey"}})
        with mock.patch.dict(os.environ, {"LITAGENT_EMAIL": "env@e.org", "NCBI_API_KEY": "envkey"}):
            got = self.app.get_config()
            self.assertEqual(got["cfg"]["email"], "file@e.org")              # редактор показывает значения файла
            self.assertEqual(got["cfg"]["keys"]["ncbi"], "filekey")
            self.assertIn({"field": "email", "env": "LITAGENT_EMAIL"}, got["env_overrides"])
            self.assertEqual(self.app.cfg()["email"], "env@e.org")           # запуски используют окружение
        self.app.post_config({"email": "file@e.org"})
        self.assertNotIn("envkey", self.app.config_path.read_text(encoding="utf-8"))

    def test_invalid_returns_field_errors(self):
        with self.assertRaises(ApiError) as cm:
            self.app.post_config({"llm": {"provider": "bad"}})
        self.assertEqual(cm.exception.code, 400)
        self.assertIn("llm.provider", json.loads(cm.exception.message))
        self.assertFalse(self.app.config_path.exists())                      # ничего не записано

    def test_existing_file_values_preserved(self):
        self.app.config_path.write_text('email = "old@e.org"\n[keys]\nncbi = "secret"\n', encoding="utf-8")
        self.app.post_config({"email": "new@e.org"})
        data = tomllib.loads(self.app.config_path.read_text(encoding="utf-8"))
        self.assertEqual(data["email"], "new@e.org")
        self.assertEqual(data["keys"]["ncbi"], "secret")                     # не присланные поля не теряются


class TestLibraryApi(Tmp):
    def test_library_and_files(self):
        self.write_index()
        d = self.app.get_library()
        self.assertEqual(len(d["records"]), 1)
        self.assertTrue(d["records"][0]["has_file"])
        self.assertEqual(d["stats"]["pdf"], 1)
        ctype, body, name = self.app.get_file("pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf")
        self.assertEqual(ctype, "application/pdf")
        self.assertEqual(body, PDF)
        self.assertEqual(name, "Smith_2022_Test_1a2b3c4d.pdf")

    def test_file_guards(self):
        self.write_index()
        (self.cwd / "secret.txt").write_text("секрет", encoding="utf-8")
        with self.assertRaises(ApiError) as cm:
            self.app.get_file("../secret.txt")
        self.assertEqual(cm.exception.code, 404)
        with self.assertRaises(ApiError) as cm:
            self.app.get_file("index.json")
        self.assertEqual(cm.exception.code, 403)
        with self.assertRaises(ApiError):
            self.app.get_file("pdf/nope.pdf")

    def test_tags_set_normalize_persist(self):
        self.write_index()
        r = self.app.post_tags({"pk": "doi:10.1/x", "tags": ["CRISPR", " gene therapy ", "crispr", ""]})
        self.assertEqual(r["tags"], ["CRISPR", "gene therapy"])          # дедуп без учёта регистра, пробелы схлопнуты
        self.assertEqual(r["all_tags"], ["CRISPR", "gene therapy"])
        saved = json.loads((self.cwd / "library" / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(saved["tags"]["doi:10.1/x"], ["CRISPR", "gene therapy"])
        rec = self.app.get_library()["records"][0]
        self.assertEqual(rec["tags"], ["CRISPR", "gene therapy"])
        self.assertEqual(rec["pk"], "doi:10.1/x")
        with self.assertRaises(ApiError) as cm:
            self.app.post_tags({"pk": "doi:нет", "tags": ["x"]})
        self.assertEqual(cm.exception.code, 404)
        with self.assertRaises(ApiError):
            self.app.post_tags({"pk": "doi:10.1/x", "tags": "не список"})

    def test_tags_survive_reregister_and_pruned_on_clean(self):
        self.write_index()
        self.app.post_tags({"pk": "doi:10.1/x", "tags": ["важное"]})
        lib = Library(self.cwd / "library")
        lib.register(Record.from_dict(lib.records["doi:10.1/x"]))         # повторная регистрация не затирает теги
        lib.save()
        self.assertEqual(Library(self.cwd / "library").tags["doi:10.1/x"], ["важное"])
        lib.clean(articles=True)
        self.assertEqual(lib.tags, {})                                    # удалённые записи уносят теги с собой

    def test_delete_records_with_files(self):
        lib = self.write_index()
        self.app.post_tags({"pk": "doi:10.1/x", "tags": ["тест"]})
        f = lib / "pdf" / "pubmed" / "Smith_2022_Test_1a2b3c4d.pdf"
        self.assertTrue(f.exists())
        r = self.app.post_library_delete({"keys": ["doi:10.1/x", "doi:нет-такой"]})
        self.assertEqual((r["deleted"], r["files"]), (1, 1))
        self.assertGreater(r["bytes"], 0)
        self.assertFalse(f.exists())
        data = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        self.assertEqual((data["records"], data["aliases"], data["tags"]), ({}, {}, {}))
        self.assertEqual(self.app.get_library()["records"], [])

    def test_delete_keeps_shared_file_and_guards_path(self):
        lib = self.write_index()
        idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        idx["records"]["doi:10.1/y"] = {**idx["records"]["doi:10.1/x"], "title": "Duplicate entry"}
        idx["records"]["doi:10.1/evil"] = {"title": "Evil", "file": "../secret.txt"}
        (lib / "index.json").write_text(json.dumps(idx), encoding="utf-8")
        (self.cwd / "secret.txt").write_text("секрет", encoding="utf-8")
        r = self.app.post_library_delete({"keys": ["doi:10.1/x", "doi:10.1/evil"]})
        self.assertEqual(r["deleted"], 2)
        self.assertEqual(r["files"], 0)                                   # общий файл нужен другой записи; чужой путь вне библиотеки
        self.assertTrue((lib / "pdf" / "pubmed" / "Smith_2022_Test_1a2b3c4d.pdf").exists())
        self.assertTrue((self.cwd / "secret.txt").exists())
        with self.assertRaises(ApiError):
            self.app.post_library_delete({"keys": []})
        with self.assertRaises(ApiError):
            self.app.post_library_delete({"keys": "не список"})

    def test_runs(self):
        self.write_run()
        runs = self.app.get_runs()["runs"]
        self.assertEqual(len(runs), 1)
        self.assertEqual(runs[0]["mode"], "manual")
        self.assertEqual(runs[0]["downloads"]["pdf"], 1)
        run = self.app.get_run("20261122-120000")
        self.assertEqual(len(run["results"]), 1)
        self.assertEqual(run["results"][0]["title"], "CRISPR therapy")
        with self.assertRaises(ApiError) as cm:
            self.app.get_run("../../etc")
        self.assertEqual(cm.exception.code, 400)
        with self.assertRaises(ApiError) as cm:
            self.app.get_run("20990101-000000")
        self.assertEqual(cm.exception.code, 404)

    def test_runs_delete(self):
        self.write_run()
        self.write_run("20261122-130000")
        (self.cwd / "library" / "runs" / "keep.txt").write_text("не запуск", encoding="utf-8")
        r = self.app.post_runs_delete({"ids": ["20261122-120000", "../runs", "20990101-000000"]})
        self.assertEqual(r["deleted"], 1)
        self.assertTrue(any("неверный идентификатор" in e for e in r["errors"]))
        self.assertFalse((self.cwd / "library" / "runs" / "20261122-120000").exists())
        self.assertTrue((self.cwd / "library" / "runs" / "20261122-130000").exists())
        self.assertTrue((self.cwd / "library" / "runs" / "keep.txt").exists())
        self.assertEqual(len(self.app.get_runs()["runs"]), 1)
        with self.assertRaises(ApiError):
            self.app.post_runs_delete({"ids": []})
        with self.assertRaises(ApiError):
            self.app.post_runs_delete({"ids": "не список"})

    def test_clear_cache(self):
        lib = self.write_index()
        cache = lib / ".http_cache"
        cache.mkdir(parents=True, exist_ok=True)
        (cache / "abc123").write_bytes(b"cached response" * 100)
        (cache / "def456").write_bytes(b"another")
        r = self.app.post_cache_clear()
        self.assertEqual((r["files"], r["errors"]), (2, []))
        self.assertGreater(r["bytes"], 0)
        self.assertEqual(list(cache.iterdir()), [])
        self.assertTrue((lib / "pdf" / "pubmed" / "Smith_2022_Test_1a2b3c4d.pdf").exists())   # статьи целы
        self.assertEqual(len(self.app.get_library()["records"]), 1)                          # индекс цел
        self.assertEqual(self.app.post_cache_clear()["files"], 0)                            # повтор — пусто


class TestPresetsSites(Tmp):
    def test_presets_crud(self):
        self.app.post_preset({"name": "gnn", "description": "графы", "args": {"query": ["graph; neural|gnn"], "oa_only": True}})
        got = self.app.get_presets()["presets"]
        self.assertEqual(len(got), 1)
        self.assertEqual(got[0]["args"]["query"], ["graph; neural|gnn"])
        self.assertIn("--oa-only", got[0]["cli"])
        self.app.delete_preset("gnn")
        self.assertEqual(self.app.get_presets()["presets"], [])
        with self.assertRaises(ApiError):
            self.app.delete_preset("gnn")
        with self.assertRaises(ApiError):
            self.app.post_preset({"name": "плохое имя!", "args": {"query": ["x"]}})

    def write_sites(self):
        site = {"name": "mysite", "title": "My Base", "search_url": "https://api.example.org/search",
                "query_param": "q", "results_path": "results", "fields": {"title": "title"}, "enabled": True}
        (self.cwd / "custom_sites.json").write_text(json.dumps({"version": 1, "sites": [site]}), encoding="utf-8")

    def test_sites_toggle_and_remove(self):
        self.write_sites()
        d = self.app.get_sites()
        self.assertEqual(len(d["custom"]), 1)
        self.assertTrue(d["custom"][0]["valid"])
        self.app.post_site("mysite", {"enabled": False})
        saved = json.loads((self.cwd / "custom_sites.json").read_text(encoding="utf-8"))
        self.assertFalse(saved["sites"][0]["enabled"])
        self.assertIn("mysite", self.app.known_sources())
        self.app.delete_site("mysite")
        self.assertEqual(self.app.get_sites()["custom"], [])
        with self.assertRaises(ApiError):
            self.app.post_site("mysite", {"enabled": True})

    def test_sites_broken_file_guard(self):
        (self.cwd / "custom_sites.json").write_text("{не json", encoding="utf-8")
        self.assertTrue(self.app.get_sites()["error"])
        with self.assertRaises(ApiError) as cm:
            self.app.post_site("mysite", {"enabled": True})
        self.assertEqual(cm.exception.code, 409)


SITE_DATA = {"name": "mysite", "title": "My Base", "about": "Тестовая база",
             "search_url": "https://api.example.org/search", "query_param": "q",
             "results_path": "results", "total_path": "meta.count", "min_interval": 1,
             "fields": {"title": "title", "authors": "authors[].name", "year": "publication_year",
                        "doi": "doi", "abstract": "abstract", "pdf_url": "pdf_url"}}
SAMPLE = {"meta": {"count": 42}, "results": [
    {"title": "Graph neural networks", "authors": [{"name": "Smith J"}], "publication_year": 2023,
     "doi": "10.1/gnn", "abstract": "About graphs.", "pdf_url": "https://example.org/p.pdf"}]}


def sample_raw(self, url, headers, dest=None, max_bytes=None):
    return 200, {}, json.dumps(SAMPLE).encode()


class TestSiteForm(Tmp):
    def test_create_site(self):
        r = self.app.post_site_create(SITE_DATA)
        self.assertEqual(r["site"]["name"], "mysite")
        self.assertIn("USER-ADDED", r["llm_details"])
        self.assertIn("mysite", self.app.known_sources())
        saved = json.loads((self.cwd / "custom_sites.json").read_text(encoding="utf-8"))
        self.assertEqual(saved["sites"][0]["fields"]["title"], "title")
        with self.assertRaises(ApiError) as cm:                            # повтор имени
            self.app.post_site_create(SITE_DATA)
        self.assertEqual(cm.exception.code, 400)
        self.assertIn("имя", json.loads(cm.exception.message)[0])

    def test_create_validation(self):
        bad = {"name": "Bad Name", "search_url": "http://evil.com/x", "fields": {}}
        with self.assertRaises(ApiError) as cm:
            self.app.post_site_create(bad)
        errs = json.loads(cm.exception.message)
        self.assertTrue(any("имя" in e for e in errs))
        self.assertTrue(any("https" in e for e in errs))
        self.assertTrue(any("fields.title" in e for e in errs))
        with self.assertRaises(ApiError) as cm:                            # запрещённый политикой хост
            self.app.post_site_create({**SITE_DATA, "name": "shadow", "search_url": "https://sci-hub.se/api"})
        self.assertTrue(any("политик" in e.lower() for e in json.loads(cm.exception.message)))
        self.assertFalse((self.cwd / "custom_sites.json").exists())        # ничего не записано

    def test_probe_suggests_paths(self):
        self.app.post_config({"email": "t@e.org"})
        with mock.patch.object(PoliteClient, "_raw", sample_raw), \
             mock.patch.object(PoliteClient, "_sleep", lambda s, x: None):
            d = self.app.post_site_probe({"search_url": "https://api.example.org/search", "query_param": "q"})
        self.assertEqual(d["results_path"], "results")
        self.assertEqual(d["total_path"], "meta.count")
        self.assertEqual(d["fields"]["title"], "title")
        self.assertEqual(d["fields"]["authors"], "authors[].name")
        self.assertEqual(d["sample"]["doi"], "10.1/gnn")
        self.assertIn("meta", d["top"])

    def test_probe_requires_email_and_url(self):
        with self.assertRaises(ApiError) as cm:
            self.app.post_site_probe({"search_url": "https://api.example.org/search"})
        self.assertIn("e-mail", cm.exception.message)
        self.app.post_config({"email": "t@e.org"})
        with self.assertRaises(ApiError):
            self.app.post_site_probe({"search_url": ""})

    def test_site_test_parses_records(self):
        self.app.post_config({"email": "t@e.org"})
        with mock.patch.object(PoliteClient, "_raw", sample_raw), \
             mock.patch.object(PoliteClient, "_sleep", lambda s, x: None):
            d = self.app.post_site_test(SITE_DATA)
        self.assertEqual(d["found"], 42)
        self.assertEqual(len(d["records"]), 1)
        self.assertEqual(d["records"][0]["title"], "Graph neural networks")
        self.assertEqual(d["records"][0]["year"], 2023)
        self.assertEqual(d["warnings"], [])
        with self.assertRaises(ApiError) as cm:                            # невалидное описание — список ошибок
            self.app.post_site_test({**SITE_DATA, "fields": {}})
        self.assertTrue(any("fields.title" in e for e in json.loads(cm.exception.message)))


class TestSupplementsApi(Tmp):
    """Веб-API доп. материалов: выдача списка, удаление файла, ручная докачка, ошибка без файла."""

    def write_supp(self):
        lib = self.write_index()
        sdir = lib / "supp" / "pubmed" / "Smith_2022_Test_1a2b3c4d"
        sdir.mkdir(parents=True, exist_ok=True)
        (sdir / "extra.xlsx").write_bytes(b"PK\x03\x04" + b"z" * 1000)
        (lib / "index.json").write_text(json.dumps({
            "records": {"doi:10.1/x": {"title": "CRISPR therapy", "authors": ["Smith J"], "year": 2022, "doi": "10.1/x",
                                       "sources": ["pubmed"], "file": "pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf",
                                       "supp": [{"file": "supp/pubmed/Smith_2022_Test_1a2b3c4d/extra.xlsx",
                                                 "name": "extra.xlsx", "size": 1004, "origin": "pmc-package",
                                                 "added": "2026-11-22T12:00:00"}],
                                       "status": "pdf"}},
            "aliases": {"doi:10.1/x": "doi:10.1/x"}}), encoding="utf-8")
        return lib

    def test_library_returns_supp(self):
        self.write_supp()
        d = self.app.get_library()
        self.assertEqual(d["stats"]["supp"], 1)
        rec = d["records"][0]
        self.assertEqual([s["name"] for s in rec["supp"]], ["extra.xlsx"])

    def test_get_file_serves_supp(self):
        self.write_supp()
        ctype, data, name = self.app.get_file("supp/pubmed/Smith_2022_Test_1a2b3c4d/extra.xlsx")
        self.assertEqual((ctype, name), ("application/octet-stream", "extra.xlsx"))
        self.assertTrue(data.startswith(b"PK\x03\x04"))

    def test_get_file_refuses_part(self):
        lib = self.write_index()
        part = lib / "pdf" / "pubmed" / "Smith_2022_Test_1a2b3c4d.pdf.part"
        part.write_bytes(b"x" * 100)
        with self.assertRaises(ApiError) as cm:
            self.app.get_file("pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf.part")
        self.assertEqual(cm.exception.code, 404)

    def test_get_library_purges_parts(self):
        lib = self.write_index()
        part = lib / "pdf" / "pubmed" / "Smith_2022_Test_deadbeef.pdf.part"
        part.write_bytes(b"x" * 100)
        d = self.app.get_library()
        self.assertFalse(part.exists())
        self.assertEqual(d["stats"]["pdf"], 1)                            # .part не попал в счётчик

    def test_supp_delete(self):
        lib = self.write_supp()
        r = self.app.post_supp_delete({"pk": "doi:10.1/x", "file": "supp/pubmed/Smith_2022_Test_1a2b3c4d/extra.xlsx"})
        self.assertTrue(r["removed"])
        self.assertEqual(r["supp"], [])
        self.assertFalse((lib / "supp" / "pubmed" / "Smith_2022_Test_1a2b3c4d" / "extra.xlsx").exists())

    def test_supp_errors(self):
        self.write_index()
        (self.cwd / "library" / "index.json").write_text(json.dumps({
            "records": {"doi:10.1/nofile": {"title": "No file yet article", "authors": [], "year": 2020,
                                            "doi": "10.1/nofile", "sources": ["pubmed"], "file": None, "supp": []}},
            "aliases": {"doi:10.1/nofile": "doi:10.1/nofile"}}), encoding="utf-8")
        with self.assertRaises(ApiError) as cm:
            self.app.post_supp_delete({"pk": "doi:нет/такой", "file": "x"})
        self.assertEqual(cm.exception.code, 404)
        with self.assertRaises(ApiError) as cm:                           # запись без скачанного файла
            self.app.post_supp_fetch({"pk": "doi:10.1/nofile"})
        self.assertEqual(cm.exception.code, 409)

    def test_supp_fetch_and_url_endpoints_wired(self):
        from core.resolve import Downloader
        self.write_supp()
        with mock.patch.object(Downloader, "fetch_supplements", return_value=2) as m:
            r = self.app.post_supp_fetch({"pk": "doi:10.1/x"})
        m.assert_called_once()
        self.assertEqual(r["added"], 2)

    def test_supp_actions_work_while_job_running(self):
        """Докачка/проверка доп. материалов не блокируются идущим запуском (иначе кнопка «бесполезна»)."""
        from core.resolve import Downloader
        self.write_supp()
        self.app.jobs.current = type("J", (), {"state": "running", "title": "чужой запуск"})()
        with mock.patch.object(Downloader, "check_supplements", return_value=True):
            self.assertTrue(self.app.post_supp_check({"pk": "doi:10.1/x"})["has_supp"])
        with mock.patch.object(Downloader, "check_supplements", return_value=True), \
             mock.patch.object(Downloader, "fetch_supplements", return_value=1) as m:
            self.assertEqual(self.app.post_supp_fetch({"pk": "doi:10.1/x"})["added"], 1)
        m.assert_called_once()
        self.assertTrue(self.app.post_tags_auto({"pk": "doi:10.1/x"})["tags"] is not None)

    def test_delete_still_blocked_while_job_running(self):
        """Удаление статей и массовые цитирования во время запуска остаются под защитой."""
        self.write_index()
        self.app.jobs.current = type("J", (), {"state": "running", "title": "запуск"})()
        with self.assertRaises(ApiError) as cm:
            self.app.post_library_delete({"keys": ["doi:10.1/x"]})
        self.assertEqual(cm.exception.code, 409)
        self.assertEqual(self.app.post_citations({}), {"updated": 0, "more": True})

    def test_supp_scan_updates_index(self):
        from core.resolve import Downloader
        lib = self.write_index()
        (lib / "index.json").write_text(json.dumps({"records": {"doi:10.1/x": {
            "title": "CRISPR therapy", "doi": "10.1/x", "pmcid": "PMC9", "sources": ["pubmed"],
            "file": "pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf", "supp": []}}, "aliases": {}}), encoding="utf-8")
        with mock.patch.object(Downloader, "check_supplements", return_value=True) as m:
            r = self.app.post_supp_scan({"limit": 10})
        m.assert_called_once()
        self.assertEqual((r["checked"], r["supp"]), (1, {"doi:10.1/x": True}))
        self.assertTrue(self.app.get_library()["records"][0]["has_supp"])
        with mock.patch.object(Downloader, "check_supplements") as m:   # статус известен — не перепроверяем
            r2 = self.app.post_supp_scan({})
        m.assert_not_called()
        self.assertEqual(r2["checked"], 0)

    def test_supp_scan_skips_records_without_pmcid(self):
        self.write_index()                                              # запись без pmcid/supp_urls
        r = self.app.post_supp_scan({})
        self.assertEqual((r["checked"], r["supp"]), (0, {}))


class TestTagsApi(Tmp):
    def test_library_server_sort(self):
        lib = self.cwd / "library"
        lib.mkdir(parents=True)
        recs = {f"doi:10.1/{i}": {"title": f"T{i}", "doi": f"10.1/{i}", "year": y, "cited_by": c, "sources": []}
                for i, (y, c) in enumerate([(2001, 5), (2020, None), (2010, 100)])}
        (lib / "index.json").write_text(json.dumps({"records": recs, "aliases": {}}), encoding="utf-8")
        self.assertEqual([r["title"] for r in self.app.get_library("year")["records"]], ["T1", "T2", "T0"])
        self.assertEqual([r["title"] for r in self.app.get_library("cited")["records"]], ["T2", "T0", "T1"])
        self.assertEqual([r["title"] for r in self.app.get_library("title")["records"]], ["T0", "T1", "T2"])

    def test_tags_auto_single_and_all(self):
        self.write_index()                                        # запись "CRISPR therapy" без тегов
        r = self.app.post_tags_auto({"pk": "doi:10.1/x"})
        self.assertTrue(r["tags"])
        self.assertTrue(all(len(t) <= 80 for t in r["tags"]))
        r2 = self.app.post_tags_auto({"all": True})               # уже помечена — новых не трогает
        self.assertEqual(r2["tagged"], 0)
        self.app.post_tags({"pk": "doi:10.1/x", "tags": []})
        r3 = self.app.post_tags_auto({"all": True})
        self.assertEqual(r3["tagged"], 1)

    def test_tags_auto_errors(self):
        self.write_index()
        with self.assertRaises(ApiError) as cm:
            self.app.post_tags_auto({"pk": "doi:нет/такой"})
        self.assertEqual(cm.exception.code, 404)
        with self.assertRaises(ApiError) as cm:
            self.app.post_tags_auto({})
        self.assertEqual(cm.exception.code, 400)

    def test_library_returns_keywords(self):
        lib = self.cwd / "library"
        (lib / "pdf").mkdir(parents=True, exist_ok=True)
        (lib / "index.json").write_text(json.dumps({"records": {"doi:10.1/k": {
            "title": "K paper", "doi": "10.1/k", "keywords": ["Gene Editing"], "has_supp": True, "supp": []}},
            "aliases": {}}), encoding="utf-8")
        rec = self.app.get_library()["records"][0]
        self.assertEqual(rec["keywords"], ["Gene Editing"])
        self.assertTrue(rec["has_supp"])


class TestJobs(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.jm = JobManager(Path(self.tmp.name))

    def tearDown(self):
        self.tmp.cleanup()

    def wait(self, job, timeout=15):
        t0 = time.monotonic()
        while job.state == "running" and time.monotonic() - t0 < timeout:
            time.sleep(0.05)
        return job

    def test_run_and_capture(self):
        job = self.jm.start("manual", [sys.executable, "-c", "print('строка раз'); print('строка два')"], "тест")
        self.wait(job)
        self.assertEqual(job.state, "done")
        self.assertEqual(job.exit_code, 0)
        self.assertEqual(job.lines, ["строка раз", "строка два"])
        snap = self.jm.snapshot(job, since=1)
        self.assertEqual(snap["lines"], ["строка два"])
        self.assertEqual(snap["total"], 2)

    def test_run_dir_marker(self):
        code = "print('Библиотека: library  |  отчёт запуска: library/runs/20261122-120000')"
        job = self.jm.start("manual", [sys.executable, "-c", code], "тест")
        self.wait(job)
        self.assertEqual(job.run_dir, "library/runs/20261122-120000")
        self.assertEqual(job.summary()["run_id"], "20261122-120000")

    def test_error_exit(self):
        job = self.jm.start("manual", [sys.executable, "-c", "import sys; print('ой'); sys.exit(2)"], "тест")
        self.wait(job)
        self.assertEqual(job.state, "error")
        self.assertEqual(job.exit_code, 2)

    def test_busy_and_cancel(self):
        job = self.jm.start("manual", [sys.executable, "-c", "import time; time.sleep(60)"], "долгая")
        with self.assertRaises(ApiError) as cm:
            self.jm.start("manual", [sys.executable, "-c", "pass"], "вторая")
        self.assertEqual(cm.exception.code, 409)
        self.jm.cancel(job.id)
        self.wait(job)
        self.assertEqual(job.state, "cancelled")
        self.jm.start("manual", [sys.executable, "-c", "pass"], "третья")     # после отмены слот свободен

    def test_unknown_job(self):
        with self.assertRaises(ApiError) as cm:
            self.jm.get("нет-такой")
        self.assertEqual(cm.exception.code, 404)


class TestRunCandidates(Tmp):
    """candidates.json в детали запуска и выборочное скачивание через /api/runs/<id>/download."""

    def write_candidates(self, rid="20261122-120000", entries=None):
        d = self.write_run(rid)
        if entries is None:
            entries = [
                {"pk": "doi:10.1/x", "title": "CRISPR therapy", "doi": "10.1/x", "sources": ["pubmed"],
                 "is_oa": True, "status": "pdf", "file": "pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf"},
                {"pk": "doi:10.1/y", "title": "Second paper", "doi": "10.1/y", "sources": ["pubmed"], "is_oa": False},
                {"pk": "doi:10.1/z", "title": "Third paper", "doi": "10.1/z", "sources": ["crossref"], "is_oa": False},
            ]
        (d / "candidates.json").write_text(json.dumps(entries), encoding="utf-8")
        return d

    def fake_start(self):
        """Перехватывает запуск фоновой задачи: проверяем argv, не запуская процесс."""
        from server.jobs import Job
        seen = {}

        def start(kind, argv, title, params=None, **kw):
            seen.update(kind=kind, argv=argv, title=title, params=params)
            return Job("test-job", kind, argv, title, params)
        return seen, start

    def test_run_detail_exposes_candidates(self):
        self.write_candidates()
        got = self.app.get_run("20261122-120000")
        self.assertEqual(len(got["candidates"]), 3)
        self.assertEqual(got["candidates"][0]["doi"], "10.1/x")
        self.assertEqual(len(got["results"]), 1)               # results.csv — только скачанные, candidates — все

    def test_run_detail_without_candidates(self):
        self.write_run()
        self.assertNotIn("candidates", self.app.get_run("20261122-120000"))

    def test_download_select_builds_argv(self):
        self.write_candidates()
        seen, start = self.fake_start()
        with mock.patch.object(self.app.jobs, "start", start):
            out = self.app.post_run_download("20261122-120000", {"select": [3, 1, 1], "pdf_only": True, "workers": 2})
        self.assertEqual(out["job"]["kind"], "download")
        self.assertEqual(seen["kind"], "download")
        argv = seen["argv"]
        i = argv.index("download")
        self.assertEqual(argv[i:i + 4], ["download", "--run", "20261122-120000", "--out"])
        self.assertEqual(argv[argv.index("--select") + 1], "1,3")     # сортировка и дедупликация
        self.assertIn("--pdf-only", argv)
        self.assertEqual(argv[argv.index("--workers") + 1], "2")
        self.assertEqual(seen["params"]["select"], [1, 3])

    def test_download_all_and_flags(self):
        self.write_candidates()
        seen, start = self.fake_start()
        with mock.patch.object(self.app.jobs, "start", start):
            self.app.post_run_download("20261122-120000", {"all": True, "oa_only": True, "supplements": True})
        self.assertIn("--all", seen["argv"])
        self.assertIn("--oa-only", seen["argv"])
        self.assertIn("--supplements", seen["argv"])
        self.assertNotIn("--select", seen["argv"])
        self.assertEqual(seen["params"]["select"], "all")

    def test_download_validation(self):
        self.write_candidates()
        for bad in ({}, {"select": []}, {"select": [0]}, {"select": [4]}, {"select": ["1"]}, {"select": [True]},
                    {"workers": 0}):
            with self.assertRaises(ApiError) as cm:
                self.app.post_run_download("20261122-120000", bad)
            self.assertEqual(cm.exception.code, 400, bad)
        with self.assertRaises(ApiError) as cm:
            self.app.post_run_download("../evil", {"all": True})
        self.assertEqual(cm.exception.code, 400)

    def test_download_without_candidates_404(self):
        self.write_run()
        with self.assertRaises(ApiError) as cm:
            self.app.post_run_download("20261122-120000", {"all": True})
        self.assertEqual(cm.exception.code, 404)

    def test_download_busy_409(self):
        self.write_candidates()
        from server.jobs import Job
        busy = Job("busy", "manual", ["manual"], "поиск")     # state=running по умолчанию
        self.app.jobs.history.append(busy)
        with self.assertRaises(ApiError) as cm:
            self.app.post_run_download("20261122-120000", {"all": True})
        self.assertEqual(cm.exception.code, 409)

    def test_download_job_runs_offline(self):
        """Настоящий фоновый CLI download: oa_only отсекает не-OA записи, скачанная берётся из индекса — без сети."""
        self.write_index()                                   # статья 10.1/x уже в библиотеке → статус exists
        self.write_candidates()
        self.app.config_path.write_text('email = "t@e.org"\n', encoding="utf-8")
        repo = str(Path(__file__).resolve().parents[1])
        with mock.patch.dict(os.environ, {"PYTHONPATH": repo + os.pathsep + os.environ.get("PYTHONPATH", "")}):
            out = self.app.post_run_download("20261122-120000", {"all": True, "oa_only": True})
            job = self.app.jobs.get(out["job"]["id"])
            t0 = time.monotonic()
            while job.state == "running" and time.monotonic() - t0 < 30:
                time.sleep(0.05)
        self.assertEqual(job.state, "done", "\n".join(job.lines))
        cand = json.loads((self.cwd / "library" / "runs" / "20261122-120000" / "candidates.json").read_text(encoding="utf-8"))
        self.assertEqual([c["status"] for c in cand[1:]], ["skip:not_oa", "skip:not_oa"])
        self.assertEqual(cand[0]["status"], "exists")          # уже скачана — повторно не качается
        self.assertTrue(cand[0]["file"])


class TestModulesApi(Tmp):
    """Реестр модулей: каталог, страницы, обнаружение новых папок."""

    def test_catalog_lists_builtin_modules(self):
        got = self.app.get_modules()
        ids = [m["id"] for m in got["modules"]]
        for mid in ("prisma_flow", "picos_builder", "search_builder", "prisma_scr_checklist"):
            self.assertIn(mid, ids)
        cats = {c["id"]: c["count"] for c in got["categories"]}
        self.assertEqual(sum(cats.values()), len(ids))
        self.assertGreaterEqual(cats["protocol"], 2)
        for m in got["modules"]:
            self.assertTrue(m["title"] and m["description"] and m["category_title"])

    def test_module_page_and_errors(self):
        page = self.app.get_module_page("prisma_flow")
        self.assertIn(b"<html", page.lower())
        for bad in ("нет_такого", "../web", "PRISMA"):
            with self.assertRaises(ApiError) as cm:
                self.app.get_module_page(bad)
            self.assertEqual(cm.exception.code, 404)

    def test_registry_discovers_new_folder(self):
        """Новый модуль = новая папка с manifest.json + index.html, без правок кода."""
        import modules
        root = self.cwd / "mods"
        good = root / "mytool"
        good.mkdir(parents=True)
        (good / "manifest.json").write_text(json.dumps(
            {"id": "mytool", "title": "Мой инструмент", "description": "тест", "category": "meta"}), encoding="utf-8")
        (good / "index.html").write_text("<html>инструмент</html>", encoding="utf-8")
        no_html = root / "nohtml"
        no_html.mkdir()
        (no_html / "manifest.json").write_text(json.dumps({"id": "nohtml", "title": "Без страницы"}), encoding="utf-8")
        bad_id = root / "badid"
        bad_id.mkdir()
        (bad_id / "manifest.json").write_text(json.dumps({"id": "Плохой ID", "title": "x"}), encoding="utf-8")
        (bad_id / "index.html").write_text("<html></html>", encoding="utf-8")
        with mock.patch.object(modules.api, "MODULES_DIR", root):
            mods = modules.list_modules()
            self.assertEqual([m["id"] for m in mods], ["mytool"])
            self.assertEqual(mods[0]["category"], "meta")
            self.assertEqual(modules.get_module("mytool")["title"], "Мой инструмент")
            self.assertIn("инструмент", modules.module_page("mytool").decode("utf-8"))
            with self.assertRaises(modules.api.ModuleError):
                modules.get_module("nohtml")


class TestHttp(Tmp):
    """Дымовой тест настоящего HTTP-сервера (uvicorn) на случайном порту."""

    def setUp(self):
        super().setUp()
        self.write_index()
        self.write_run()
        self.server = uvicorn.Server(uvicorn.Config(create_app(self.app), host="127.0.0.1", port=0,
                                                    log_level="warning", access_log=False, ws="none"))
        self.thread = threading.Thread(target=self.server.run, daemon=True)
        self.thread.start()
        t0 = time.monotonic()
        while not self.server.started and time.monotonic() - t0 < 10:
            time.sleep(0.02)
        if not self.server.started:
            raise RuntimeError("uvicorn не запустился")
        self.port = self.server.servers[0].sockets[0].getsockname()[1]
        # дожидаемся реальной готовности отвечать (started != готовность роутов)
        t0 = time.monotonic()
        while time.monotonic() - t0 < 10:
            try:
                with urllib.request.urlopen(self.url("/health"), timeout=2) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.05)

    def tearDown(self):
        self.server.should_exit = True
        self.thread.join(timeout=5)
        super().tearDown()

    def url(self, path):
        return f"http://127.0.0.1:{self.port}{path}"

    def get(self, path):
        with urllib.request.urlopen(self.url(path), timeout=10) as r:
            return r.status, r.headers.get("Content-Type"), r.read()

    def test_index_html(self):
        status, ctype, body = self.get("/")
        self.assertEqual(status, 200)
        self.assertIn("text/html", ctype)
        self.assertIn("litagent", body.decode("utf-8"))

    def test_health(self):
        status, _, body = self.get("/health")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body), {"status": "ok"})

    def test_state_and_config(self):
        status, _, body = self.get("/api/state")
        self.assertEqual(status, 200)
        state = json.loads(body)
        self.assertIn("pubmed", state["sources"]["builtin"])
        self.assertEqual(state["library"]["pdf"], 1)
        req = urllib.request.Request(self.url("/api/config"), method="POST",
                                     data=json.dumps({"email": "t@e.org", "sources": ["pubmed"]}).encode(),
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=10) as r:
            self.assertEqual(r.status, 200)
        self.assertTrue(self.app.config_path.exists())

    def test_files_and_traversal(self):
        status, ctype, body = self.get("/files/pdf/pubmed/Smith_2022_Test_1a2b3c4d.pdf")
        self.assertEqual(status, 200)
        self.assertEqual(ctype, "application/pdf")
        self.assertEqual(body, PDF)
        for bad in ("/files/../secret.txt", "/files/%2e%2e%2fsecret.txt", "/files/index.json"):
            (self.cwd / "secret.txt").write_text("секрет", encoding="utf-8")
            with self.assertRaises(urllib.error.HTTPError) as cm:
                self.get(bad)
            self.assertIn(cm.exception.code, (403, 404))
            self.assertNotIn("секрет", cm.exception.read().decode("utf-8", "replace"))

    def test_run_detail_and_404(self):
        status, _, body = self.get("/api/runs/20261122-120000")
        self.assertEqual(status, 200)
        self.assertEqual(len(json.loads(body)["results"]), 1)
        with self.assertRaises(urllib.error.HTTPError) as cm:
            self.get("/api/" + urllib.parse.quote("несуществует"))
        self.assertEqual(cm.exception.code, 404)

    def test_bad_json_body(self):
        req = urllib.request.Request(self.url("/api/config"), method="POST", data="{не json".encode(),
                                     headers={"Content-Type": "application/json"})
        with self.assertRaises(urllib.error.HTTPError) as cm:
            urllib.request.urlopen(req, timeout=10)
        self.assertEqual(cm.exception.code, 400)

    def post(self, path, obj):
        req = urllib.request.Request(self.url(path), method="POST", data=json.dumps(obj).encode(),
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read())

    def test_tags_and_delete_via_http(self):
        status, r = self.post("/api/library/tags", {"pk": "doi:10.1/x", "tags": ["CRISPR"]})
        self.assertEqual(status, 200)
        self.assertEqual(r["tags"], ["CRISPR"])
        _, _, lib = self.get("/api/library")
        self.assertEqual(json.loads(lib)["records"][0]["tags"], ["CRISPR"])
        status, r = self.post("/api/library/delete", {"keys": ["doi:10.1/x"]})
        self.assertEqual((status, r["deleted"], r["files"]), (200, 1, 1))
        _, _, lib = self.get("/api/library")
        self.assertEqual(json.loads(lib)["records"], [])

    def test_site_create_via_http(self):
        status, r = self.post("/api/sites", SITE_DATA)
        self.assertEqual(status, 200)
        self.assertEqual(r["site"]["name"], "mysite")
        _, _, sites = self.get("/api/sites")
        self.assertEqual(len(json.loads(sites)["custom"]), 1)

    def test_runs_delete_and_cache_clear_via_http(self):
        cache = self.cwd / "library" / ".http_cache"
        cache.mkdir(parents=True, exist_ok=True)
        (cache / "x").write_bytes(b"data")
        status, r = self.post("/api/cache/clear", {})
        self.assertEqual((status, r["files"]), (200, 1))
        status, r = self.post("/api/runs/delete", {"ids": ["20261122-120000"]})
        self.assertEqual((status, r["deleted"]), (200, 1))
        _, _, runs = self.get("/api/runs")
        self.assertEqual(json.loads(runs)["runs"], [])

    def test_lang_scripts(self):
        status, _, body = self.get("/lang.js")
        self.assertEqual(status, 200)
        self.assertIn("LITAGENT_DICT", body.decode("utf-8"))
        status, _, body = self.get("/lang-dict.js")
        self.assertEqual(status, 200)
        self.assertIn("\u2194", body.decode("utf-8"))

    def test_module_page_lang_en(self):
        status, _, body = self.get("/modules/prisma_flow/embed?lang=en")
        self.assertEqual(status, 200)
        self.assertIn(b"lang-dict.js", body)
        status, _, body = self.get("/ru/modules/prisma_flow/embed")
        self.assertEqual(status, 200)
        self.assertNotIn(b"lang-dict.js", body)

    def test_error_format_404_and_405(self):
        with self.assertRaises(urllib.error.HTTPError) as cm:
            self.get("/api/" + urllib.parse.quote("несуществует"))
        self.assertEqual(cm.exception.code, 404)
        self.assertEqual(json.loads(cm.exception.read()), {"error": "Нет такого адреса."})
        req = urllib.request.Request(self.url("/api/state"), method="DELETE")
        with self.assertRaises(urllib.error.HTTPError) as cm:
            urllib.request.urlopen(req, timeout=10)
        self.assertEqual(cm.exception.code, 405)
        self.assertEqual(json.loads(cm.exception.read()), {"error": "Метод не поддерживается."})

    def test_empty_and_non_object_body(self):
        req = urllib.request.Request(self.url("/api/cache/clear"), method="POST", data=b"")
        with urllib.request.urlopen(req, timeout=10) as r:      # пустое тело = {} (как раньше)
            self.assertEqual(r.status, 200)
        req = urllib.request.Request(self.url("/api/cache/clear"), method="POST", data=b"[1,2]",
                                     headers={"Content-Type": "application/json"})
        with self.assertRaises(urllib.error.HTTPError) as cm:
            urllib.request.urlopen(req, timeout=10)
        self.assertEqual(cm.exception.code, 400)
        self.assertEqual(json.loads(cm.exception.read()), {"error": "Ожидается JSON-объект."})

    def test_module_page_via_http(self):
        for path in ("/modules/prisma_flow/embed", "/modules/prisma_flow/embed/"):
            status, ctype, body = self.get(path)
            self.assertEqual(status, 200)
            self.assertIn("text/html", ctype)
            self.assertIn(b"<html", body.lower())
        with self.assertRaises(urllib.error.HTTPError) as cm:
            self.get("/modules/" + urllib.parse.quote("нет_такого") + "/embed")
        self.assertEqual(cm.exception.code, 404)

    def test_encoded_cyrillic_names(self):
        """Фронтенд шлёт имена через encodeURIComponent — сервер обязан их раскодировать."""
        self.app.post_preset({"name": "тема", "args": {"query": ["x"]}})
        req = urllib.request.Request(self.url("/api/presets/" + urllib.parse.quote("тема")), method="DELETE")
        with urllib.request.urlopen(req, timeout=10) as r:
            self.assertEqual(json.loads(r.read()), {"removed": "тема"})
        lib = self.cwd / "library" / "pdf" / "pubmed"
        (lib / "Смит_2022_Тест_1a2b3c4d.pdf").write_bytes(PDF)
        status, ctype, body = self.get("/files/pdf/pubmed/" + urllib.parse.quote("Смит_2022_Тест_1a2b3c4d.pdf"))
        self.assertEqual((status, ctype), (200, "application/pdf"))
        self.assertEqual(body, PDF)

    def test_jobs_poll_via_http(self):
        """Полный цикл фоновой задачи через HTTP: старт, поллинг лога, история (dry-run, без сети)."""
        repo = str(Path(__file__).resolve().parents[1])
        with mock.patch.dict(os.environ, {"PYTHONPATH": repo + os.pathsep + os.environ.get("PYTHONPATH", "")}):
            status, r = self.post("/api/search", {"mode": "manual", "topics": ["cancer"],
                                                  "sources": ["pubmed"], "dry_run": True})
        self.assertEqual(status, 200)
        jid = r["job"]["id"]
        t0 = time.monotonic()
        while time.monotonic() - t0 < 30:
            _, _, body = self.get(f"/api/jobs/{jid}?since=0")
            snap = json.loads(body)
            if snap["state"] != "running":
                break
            time.sleep(0.1)
        self.assertEqual(snap["state"], "done", "\n".join(snap["lines"]))
        self.assertIsInstance(snap["lines"], list)
        self.assertIsInstance(snap["total"], int)
        _, _, body = self.get("/api/jobs")
        self.assertIn(jid, [j["id"] for j in json.loads(body)["jobs"]])


if __name__ == "__main__":
    unittest.main()


class TestGraph(Tmp):
    """Граф статей: хранение ручных/LLM-связей и предложения LLM."""

    def two_records(self):
        from core.store import Library
        from core.models import Record
        lib = Library(self.cwd / "library")
        for doi, title in (("10.1/a", "Paper A"), ("10.1/b", "Paper B")):
            lib.register(Record(title=title, doi=doi, sources=["pubmed"], keywords=["crispr"]))
        lib.save()
        return "doi:10.1/a", "doi:10.1/b"

    def test_link_crud(self):
        a, b = self.two_records()
        self.assertEqual(self.app.get_graph()["links"], [])
        r = self.app.post_graph_link({"a": a, "b": b})
        self.assertEqual(len(r["links"]), 1)
        r = self.app.post_graph_link({"a": b, "b": a})          # дубль не создаётся
        self.assertEqual(len(r["links"]), 1)
        r = self.app.delete_graph_link({"a": a, "b": b})
        self.assertEqual(r["links"], [])

    def test_link_validation(self):
        a, b = self.two_records()
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_link({"a": a, "b": a})
        self.assertEqual(cm.exception.code, 400)
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_link({"a": a, "b": "doi:nope"})
        self.assertEqual(cm.exception.code, 404)

    def test_suggest_without_llm_409(self):
        self.two_records()
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_suggest()
        self.assertEqual(cm.exception.code, 409)

    def test_topics_roundtrip(self):
        a, b = self.two_records()
        self.assertEqual(self.app.get_graph()["topics"], [])
        r = self.app.post_graph_topics({"topics": [
            {"id": "t1", "name": "CRISPR", "color": "#e2b04a", "terms": ["crispr"], "include": [a], "exclude": [b]}]})
        self.assertEqual(r["topics"][0]["name"], "CRISPR")
        got = self.app.get_graph()["topics"]
        self.assertEqual(got[0]["include"], [a])
        self.assertEqual(got[0]["exclude"], [b])
        self.assertEqual(self.app.post_graph_topics({"topics": []})["topics"], [])
        self.assertEqual(self.app.get_graph()["links"], [])      # темы не трогают связи

    def test_topics_validation(self):
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_topics({"topics": [{"name": "  "}]})
        self.assertEqual(cm.exception.code, 400)
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_topics({"topics": "nope"})
        self.assertEqual(cm.exception.code, 400)
        r = self.app.post_graph_topics({"topics": [{"name": "T", "color": "red", "terms": ["x", 5, ""]}]})
        self.assertEqual(r["topics"][0]["color"], "")            # неверный цвет сбрасывается
        self.assertEqual(r["topics"][0]["terms"], ["x"])

    def test_topics_suggest_without_llm_409(self):
        self.two_records()
        with self.assertRaises(ApiError) as cm:
            self.app.post_graph_topics_suggest()
        self.assertEqual(cm.exception.code, 409)

    def test_topics_suggest_maps_members(self):
        a, b = self.two_records()
        (self.cwd / "litagent.toml").write_text('[llm]\nprovider = "ollama"\n', encoding="utf-8")
        with mock.patch("core.llm.LLM") as L:
            L.return_value.chat_json.return_value = {"topics": [
                {"name": "Genome editing", "terms": ["CRISPR"], "members": [0, 1, 99, "x"]}]}
            r = self.app.post_graph_topics_suggest()
        self.assertEqual(r["topics"][0]["name"], "Genome editing")
        self.assertEqual(r["topics"][0]["terms"], ["crispr"])
        self.assertEqual(r["topics"][0]["include"], [a, b])


class TestI18nRoutes(TestHttp):
    """Языковые версии /ru и /eng публичные; /en — алиас; модули получают переводчик экспорта при lang=en."""

    def test_lang_versions(self):
        for p in ("/", "/ru", "/ru/", "/library", "/ru/library"):
            status, ctype, body = self.get(p)
            self.assertEqual(status, 200, p)
            self.assertIn("text/html", ctype)
            self.assertIn(b"chat-input", body)

    def test_en_alias_redirects(self):
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, req, fp, code, msg, headers, newurl):
                return None
        opener = urllib.request.build_opener(NoRedirect)
        for alias in ("/en", "/eng"):
            with self.assertRaises(urllib.error.HTTPError) as cm:
                opener.open(self.url(alias), timeout=10)
            self.assertEqual(cm.exception.code, 302)
            self.assertEqual(cm.exception.headers.get("Location"), "/")

    def test_module_export_translator_injected(self):
        _, _, en = self.get("/modules/picos_builder/embed?lang=en")
        self.assertIn(b"module-i18n.js", en)
        self.assertIn(b"lang-dict.js", en)
        _, _, ru = self.get("/ru/modules/picos_builder/embed")
        self.assertNotIn(b"module-i18n.js", ru)

    def test_eng_index_no_russian_flash(self):
        _, _, en = self.get("/")
        body = en.decode("utf-8")
        self.assertNotIn("Библиотека", body)      # статическая разметка сразу EN
        self.assertNotIn("Настройки запроса", body)
        self.assertIn("Library", body)
        _, _, ru = self.get("/ru")
        self.assertIn("Библиотека", ru.decode("utf-8"))

    def test_eng_module_static_translated(self):
        _, _, en = self.get("/modules/prisma_flow/embed?lang=en")
        body = en.decode("utf-8")
        self.assertIn("locSvg", body)             # языковая таблица PRISMA на месте
        self.assertNotIn("Генератор PRISMA-диаграммы", body)   # заголовок переведён сервером


class TestChat(Tmp):
    """Диалог поиска: история, запрос с параметрами, фиксация отчёта."""

    def test_heuristic_params(self):
        from server.chat import _heuristic_params
        p = _heuristic_params("найди GNN 2020-2024, только OA, скачай 20 PDF")
        self.assertEqual(p["year_from"], 2020)
        self.assertEqual(p["year_to"], 2024)
        self.assertTrue(p["oa_only"])
        self.assertEqual(p["max_downloads"], 20)
        self.assertEqual(p["count"], 20)
        self.assertEqual(_heuristic_params("скачай 5 статей про CRISPR")["count"], 5)
        self.assertEqual(_heuristic_params("найди 10 статей")["max_downloads"], 10)
        self.assertEqual(_heuristic_params("просто тема"), {})

    def test_message_and_finish(self):
        r = self.app.post_chat_message({"text": "cancer", "mode": "manual",
                                        "params": {"dry_run": True, "sources": ["pubmed"]}})
        self.assertEqual([m["kind"] for m in r["messages"]], ["request", "progress"])
        jid = r["job"]["id"]
        repo = str(Path(__file__).resolve().parents[1])
        with mock.patch.dict(os.environ, {"PYTHONPATH": repo + os.pathsep + os.environ.get("PYTHONPATH", "")}):
            t0 = time.monotonic()
            while time.monotonic() - t0 < 30:
                snap = self.app.get_job(jid)
                if snap["state"] != "running":
                    break
                time.sleep(0.1)
        self.assertEqual(snap["state"], "done", "\n".join(snap["lines"]))
        fin = self.app.post_chat_finish({"job": jid, "run": snap.get("run_id"), "text": "готово",
                                         "steps": ["PubMed: найдено 3", "скачан PDF: a.pdf"]})
        self.assertEqual(fin["message"]["kind"], "report" if snap.get("run_id") else "error")
        self.assertEqual(fin["message"]["steps"], ["PubMed: найдено 3", "скачан PDF: a.pdf"])
        msgs = self.app.get_chat()["messages"]
        self.assertEqual(len(msgs), 2)
        self.assertEqual(msgs[0]["text"], "cancer")
        self.assertEqual(self.app.post_chat_clear()["messages"], [])

    def test_append_validation(self):
        with self.assertRaises(ApiError) as cm:
            self.app.post_chat_append({"kind": "request"})
        self.assertEqual(cm.exception.code, 400)
        m = self.app.post_chat_append({"kind": "note", "text": "скачивание запущено"})["message"]
        self.assertEqual(m["role"], "assistant")

    def test_stale_progress_settled_on_read(self):
        # задача исчезла (рестарт сервера) — прогресс-сообщение не должно вечно «крутиться»
        m = self.app.post_chat_append({"kind": "progress", "job": "j-gone", "text": "Задача…"})["message"]
        msgs = self.app.get_chat()["messages"]
        mm = next(x for x in msgs if x["id"] == m["id"])
        self.assertEqual(mm["kind"], "note")
        self.assertIn("завершена", mm["text"])
        self.assertNotIn("job", mm)

    def test_sources_sanitized(self):
        # неизвестное имя/алиас не роняет запрос: алиас → канон, неизвестное → отброс
        r = self.app.post_chat_message({"text": "cancer", "mode": "manual",
                                        "params": {"dry_run": True, "sources": ["semantic_scholar", "pubmed", "nope"]}})
        msgs = self.app.get_chat()["messages"]
        self.assertEqual(msgs[0]["params"]["sources"], ["semanticscholar", "pubmed"])
        self.assertIn(r["job"]["state"], ("running", "done"))

    def test_llm_sources_respect_panel(self):
        (self.cwd / "litagent.toml").write_text('[llm]\nprovider = "ollama"\n', encoding="utf-8")
        with mock.patch("core.llm.LLM") as L:
            L.return_value.chat_json.return_value = {"goal": "x", "sources": ["semantic_scholar", "arxiv"]}
            self.app.post_chat_message({"text": "x", "mode": "auto",
                                        "params": {"dry_run": True, "sources": ["pubmed"]}})
        msgs = self.app.get_chat()["messages"]
        self.assertEqual(msgs[0]["params"]["sources"], ["pubmed"])   # выбор панели главнее LLM

    def test_threads_archive_switch(self):
        self.app.post_chat_append({"kind": "note", "text": "первый"})
        t1 = self.app.get_chat()["active"]
        r = self.app.post_chat_new()
        t2 = r["active"]
        self.assertNotEqual(t1, t2)
        self.assertEqual(r["messages"], [])
        self.app.post_chat_append({"kind": "note", "text": "второй"})
        self.assertEqual(len(self.app.get_chat()["threads"]), 2)
        sw = self.app.post_chat_switch({"id": t1})
        self.assertEqual([m["text"] for m in sw["messages"]], ["первый"])
        self.assertEqual(len(sw["threads"]), 2)          # оба с сообщениями — оба в архиве
        with self.assertRaises(ApiError) as cm:
            self.app.post_chat_switch({"id": "nope"})
        self.assertEqual(cm.exception.code, 404)

    def test_archive_prune_and_delete(self):
        self.app.post_chat_append({"kind": "note", "text": "a"})
        t1 = self.app.get_chat()["active"]
        n1 = self.app.post_chat_new()["active"]
        n2 = self.app.post_chat_new()["active"]
        self.assertEqual(n1, n2)                          # пустой активный переиспользуется
        self.app.post_chat_append({"kind": "note", "text": "b"})
        d = self.app.post_chat_delete({"id": t1})
        self.assertNotIn(t1, [t["id"] for t in d["threads"]])
        self.assertEqual(d["active"], n2)
        d2 = self.app.post_chat_delete({"id": n2})        # удаляем активный → откат к последнему
        self.assertIsNone(d2["active"])
        self.assertEqual(d2["messages"], [])
        with self.assertRaises(ApiError) as cm:
            self.app.post_chat_delete({"id": "nope"})
        self.assertEqual(cm.exception.code, 404)


class TestUserModules(Tmp):
    """Конструктор модулей: версии и откат; магазин: премодерация и установка."""

    def test_create_save_rollback(self):
        r = self.app.post_my_module({"manifest": {"title": "Сумматор", "category": "other"},
                                     "inputs": [{"name": "a", "label": "A", "type": "number", "default": "1"}],
                                     "code": "return {s: v.a * 2};"}, author="t@e.org")
        mid = r["id"]
        self.assertRegex(mid, r"^u_[a-z0-9]{6,24}$")
        self.assertIn("compute", r["html"])
        self.assertIn("LA.library", r["html"])
        r2 = self.app.post_my_module_save(mid, {"html": r["html"].replace("v.a * 2", "v.a * 3")})
        self.assertEqual(r2["meta"]["version"], 2)
        r3 = self.app.post_my_module_rollback(mid, {"version": 1})
        self.assertEqual(r3["meta"]["version"], 3)
        self.assertIn("v.a * 2", r3["html"])
        self.assertEqual(len(self.app.get_my_modules()["modules"]), 1)
        self.app.delete_my_module(mid)
        self.assertEqual(self.app.get_my_modules()["modules"], [])

    def test_shop_moderation_install(self):
        mid = self.app.post_my_module({"manifest": {"title": "M", "category": "other"}}, author="a@e.org")["id"]
        it = self.app.post_shop_publish(mid, "uid1", author="a@e.org")["item"]
        self.assertEqual(it["status"], "pending")
        self.assertEqual(self.app.get_shop("uid2")["items"], [])          # чужой pending не виден
        self.assertEqual(len(self.app.get_shop("uid1")["items"]), 1)      # автор видит свой
        self.app.post_shop_moderate(it["id"], {"action": "approve"})
        self.assertEqual(len(self.app.get_shop("uid2")["items"]), 1)
        inst = self.app.post_shop_install(it["id"], "uid2", author="b@e.org")
        self.assertNotEqual(inst["id"], mid)
        self.assertEqual(inst["manifest"]["title"], "M")
        self.assertIn("a@e.org", self.app.get_my_module(inst["id"])["meta"]["origin"])
        self.assertTrue(self.app.get_shop_page(it["id"], "uid2"))
        self.app.post_shop_unpublish(it["id"], "uid1")
        self.assertEqual(self.app.get_shop("uid2")["items"], [])

    def test_shop_reject_and_guard(self):
        mid = self.app.post_my_module({"manifest": {"title": "M2"}}, author="a@e.org")["id"]
        it = self.app.post_shop_publish(mid, "uid1")["item"]
        self.app.post_shop_moderate(it["id"], {"action": "reject"})
        self.assertEqual(self.app.get_shop("uid2")["items"], [])
        with self.assertRaises(ApiError) as cm:
            self.app.post_shop_install(it["id"], "uid2")
        self.assertEqual(cm.exception.code, 404)


class TestAreas(Tmp):
    """Области обзоров: эксклюзивы вне каталога, порядок, персональные добавления."""

    def test_exclusive_not_in_catalog(self):
        import modules.api as mapi
        ids = {m["id"] for m in mapi.list_modules()}
        self.assertNotIn("cochrane_search", ids)
        self.assertNotIn("psych_scale_analysis", ids)
        self.assertNotIn("survey_design_effect", ids)
        self.assertNotIn("ai_benchmark_ci", ids)
        allids = {m["id"] for m in mapi.all_modules()}
        self.assertIn("cochrane_search", allids)

    def test_areas_payload_order_and_exclusive(self):
        areas = self.app.get_areas()["areas"]
        self.assertEqual([a["id"] for a in areas],
                         ["evidence_medicine", "evidence_psychology", "evidence_sociology", "applied_ai"])
        med = areas[0]
        self.assertIn(med["modules"][0]["id"], med["exclusive"])   # эксклюзивы — первыми
        self.assertIn("cochrane_search", med["exclusive"])
        self.assertIn("cochrane_search", [m["id"] for m in med["modules"]])
        self.assertNotIn("gc_content", [m["id"] for m in med["modules"]])  # не все модули
        ai = areas[3]
        self.assertIn("ai_benchmark_ci", ai["exclusive"])
        self.assertIn("mcnemar", [m["id"] for m in ai["modules"]])

    def test_area_add_remove(self):
        r = self.app.post_area_add("evidence_medicine", {"module": "heatmap"})
        med = next(a for a in r["areas"] if a["id"] == "evidence_medicine")
        self.assertIn("heatmap", med["added"])
        with self.assertRaises(ApiError) as cm:
            self.app.post_area_add("evidence_medicine", {"module": "cochrane_search"})  # эксклюзив нельзя
        self.assertEqual(cm.exception.code, 400)
        with self.assertRaises(ApiError) as cm:
            self.app.post_area_add("nope", {"module": "heatmap"})
        self.assertEqual(cm.exception.code, 404)
        r2 = self.app.post_area_remove("evidence_medicine", {"module": "heatmap"})
        med2 = next(a for a in r2["areas"] if a["id"] == "evidence_medicine")
        self.assertNotIn("heatmap", med2["added"])


class TestGroups(Tmp):
    """Группы статей: состав, применения, журнал, ИИ без LLM → 409."""

    def test_group_lifecycle(self):
        self.write_index()
        g = self.app.post_group({"title": "T", "members": ["doi:10.1/x"]})["group"]
        gid = g["id"]
        self.assertEqual(g["members"], ["doi:10.1/x"])
        self.app.post_group_apply(gid, {"module": "screening_tool", "result": {"n": 1}})
        self.app.post_group_members(gid, {"add": ["doi:10.1/y"], "remove": []})
        j = self.app.group_journal(gid)
        self.assertEqual(len(j["applications"]), 1)
        self.assertEqual(j["applications"][0]["module"], "screening_tool")
        self.assertIn("doi:10.1/y", j["members"])
        self.assertTrue(any(e["type"] == "apply" for e in j["events"]))
        self.assertEqual(len(self.app.get_groups()["groups"]), 1)
        self.app.delete_group(gid)
        self.assertEqual(self.app.get_groups()["groups"], [])

    def test_group_empty_400(self):
        with self.assertRaises(ApiError) as cm:
            self.app.post_group({"members": []})
        self.assertEqual(cm.exception.code, 400)

    def test_group_ai_without_llm_409(self):
        self.write_index()
        g = self.app.post_group({"members": ["doi:10.1/x"]})["group"]
        for fn in (self.app.post_group_ai_screen, self.app.post_group_ai_topics, self.app.post_group_ai_summary):
            with self.assertRaises(ApiError) as cm:
                fn(g["id"])
            self.assertEqual(cm.exception.code, 409)


class TestLLMProfiles(Tmp):
    """Свои нейросети: профили в конфиге, выбор активной, админский полный конфиг."""

    def test_validate_and_roundtrip(self):
        from server.config import validate_config, dump_toml
        data = {"llm": {"provider": "none", "profiles": [
            {"name": "my-net", "provider": "openai", "base_url": "http://gpu:8000/v1", "model": "my-model", "api_key": "k"}],
            "active": "my-net"}}
        cfg, errors = validate_config(data, cli.DEFAULT_CFG["sources"])
        self.assertEqual(errors, {})
        self.assertEqual(cfg["llm"]["profiles"][0]["name"], "my-net")
        self.assertEqual(cfg["llm"]["active"], "my-net")
        back = tomllib.loads(dump_toml(cfg))
        self.assertEqual(back["llm"]["profiles"][0]["base_url"], "http://gpu:8000/v1")
        self.assertEqual(back["llm"]["active"], "my-net")

    def test_validate_bad_profile(self):
        from server.config import validate_config
        cfg, errors = validate_config({"llm": {"profiles": [{"name": "x", "provider": "nope"}]}}, cli.DEFAULT_CFG["sources"])
        self.assertTrue(any("profiles" in k for k in errors))
        cfg, errors = validate_config({"llm": {"profiles": [{"name": "ok", "provider": "openai"}], "active": "ghost"}}, cli.DEFAULT_CFG["sources"])
        self.assertEqual(cfg["llm"]["active"], "")          # несуществующий активный сбрасывается

    def test_make_llm_uses_active_profile(self):
        from server.runner import make_llm
        from core.llm import LLM
        import argparse
        cfg = {"llm": {"provider": "none", "base_url": "", "model": "", "temperature": 0.2, "timeout": 5,
                       "num_ctx": 8192, "scope": "GIGACHAT_API_PERS", "ca_bundle": "", "oauth_url": "",
                       "profiles": [{"name": "my-net", "provider": "openai", "base_url": "http://gpu:8000/v1",
                                     "model": "my-model", "api_key": "k"}], "active": "my-net"},
               "keys": {}}
        a = argparse.Namespace(no_llm=False, llm_provider=None, llm_url=None, model=None,
                               gigachat_scope=None, gigachat_ca_bundle=None)
        with mock.patch.object(LLM, "ping", return_value=True):
            llm = make_llm(cfg, a)
        self.assertIsNotNone(llm)
        self.assertEqual(llm.base_url, "http://gpu:8000/v1")
        self.assertEqual(llm.model, "my-model")

    def test_admin_sees_full_global_config(self):
        from server.accounts import AccountManager
        am = AccountManager(self.cwd, self.cwd / "litagent.toml", admin_email="a@e.org", admin_password="adminpass123")
        admin = am.find_by_email("a@e.org")
        w = am.web_for(admin)
        got = w.get_config()
        self.assertEqual(got["global_sections"], [])          # админу видны все секции, в т.ч. llm
        self.assertIn("llm", got["cfg"])
        r = w.post_config({"llm": {"provider": "openai", "base_url": "http://x/v1", "model": "m",
                                   "profiles": [{"name": "n", "provider": "openai", "base_url": "http://y/v1", "model": "mm"}],
                                   "active": "n"}})
        self.assertEqual(r["cfg"]["llm"]["active"], "n")
        self.assertTrue((self.cwd / "litagent.toml").exists())

    def test_runner_job_gets_account_email_in_env(self):
        # в режиме аккаунтов почта не лежит в файле — она должна попадать в окружение runner'а
        import io
        captured = {}

        def fake_popen(argv, **kw):
            captured["env"] = kw.get("env")
            p = mock.MagicMock(returncode=0)
            p.stdout = io.BytesIO(b"")
            p.wait.return_value = 0
            return p

        orig_popen, subprocess.Popen = subprocess.Popen, fake_popen
        try:
            jm = JobManager(self.cwd, max_jobs=2)
            job = Job("000000-0", "manual", [sys.executable, "-m", "server.runner", "manual", "-q", "t"], "t",
                     email="acc@e.org")
            jm._run(job)
        finally:
            subprocess.Popen = orig_popen
        self.assertIsNotNone(captured.get("env"))
        self.assertEqual(captured["env"].get("LITAGENT_EMAIL"), "acc@e.org")

    def test_job_without_email_does_not_override_env(self):
        import io
        captured = {}

        def fake_popen(argv, **kw):
            captured["env"] = kw.get("env")
            p = mock.MagicMock(returncode=0)
            p.stdout = io.BytesIO(b"")
            p.wait.return_value = 0
            return p

        orig_popen, subprocess.Popen = subprocess.Popen, fake_popen
        try:
            os.environ["LITAGENT_EMAIL"] = "env@e.org"
            jm = JobManager(self.cwd, max_jobs=2)
            job = Job("000000-0", "manual", [sys.executable, "-m", "server.runner", "manual", "-q", "t"], "t")
            jm._run(job)
        finally:
            subprocess.Popen = orig_popen
            os.environ.pop("LITAGENT_EMAIL", None)
        self.assertEqual(captured["env"].get("LITAGENT_EMAIL"), "env@e.org")
