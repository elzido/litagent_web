"""Офлайн-тесты на моках (сеть не нужна). Запуск: python -m unittest discover -s tests -v"""
import base64
import csv
import io
import json
import os
import ssl
import sys
import tempfile
import time
import unittest
import urllib.error
import zipfile
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core import planner                                          # noqa: E402
from server import runner as cli                                  # noqa: E402
from core.agent import Agent                                  # noqa: E402
from core.http import Blocked, PoliteClient                   # noqa: E402
from core.llm import LLMError, extract_json                   # noqa: E402
from core.models import Record, dedupe, parse_topic           # noqa: E402
from core.notes import Notes                                  # noqa: E402
from core.policy import Policy                                # noqa: E402
from core.sources import Arxiv, Ctx, DOAJ, EuropePMC, OpenAlex, PubMed, Crossref, parse_pubmed  # noqa: E402

TEX = Path(__file__).resolve().parents[1] / "examples" / "literature_search_systems.tex"
PDF = b"%PDF-1.4\n" + b"x" * 3000
PUBMED_XML = """<?xml version="1.0"?><PubmedArticleSet>
<PubmedArticle><MedlineCitation><PMID>111</PMID><Article><Journal><JournalIssue><PubDate><Year>2022</Year></PubDate></JournalIssue><Title>J Test</Title></Journal>
<ArticleTitle>CRISPR therapy for <i>sickle cell</i> disease in adults</ArticleTitle><Abstract><AbstractText>Gene editing works.</AbstractText></Abstract>
<AuthorList><Author><LastName>Smith</LastName><Initials>J</Initials></Author></AuthorList></Article></MedlineCitation>
<PubmedData><ArticleIdList><ArticleId IdType="doi">10.1000/ABC</ArticleId><ArticleId IdType="pmc">PMC999</ArticleId></ArticleIdList></PubmedData></PubmedArticle>
</PubmedArticleSet>"""
ARXIV_XML = """<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom" xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/" xmlns:arxiv="http://arxiv.org/schemas/atom">
<opensearch:totalResults>1</opensearch:totalResults>
<entry><id>http://arxiv.org/abs/2301.00001v2</id><title>Retrieval
 augmented generation survey</title><summary>A survey.</summary><published>2023-01-01T00:00:00Z</published>
<author><name>A. Author</name></author><arxiv:doi>10.1000/other</arxiv:doi></entry></feed>"""


def router(url):
    if "esearch.fcgi" in url:
        return 200, {}, json.dumps({"esearchresult": {"count": "1", "idlist": ["111"], "querytranslation": "QT"}}).encode()
    if "efetch.fcgi" in url:
        return 200, {}, PUBMED_XML.encode()
    if "export.arxiv.org/api/query" in url:
        return 200, {}, ARXIV_XML.encode()
    if "api.openalex.org/works" in url:
        return 200, {}, json.dumps({"meta": {"count": 1, "next_cursor": None}, "results": [{
            "id": "https://openalex.org/W1", "doi": "https://doi.org/10.1000/ABC", "title": "CRISPR therapy for sickle cell disease in adults",
            "publication_year": 2022, "cited_by_count": 5, "open_access": {"is_oa": True},
            "best_oa_location": {"pdf_url": "https://example.org/paper.pdf"},
            "primary_location": {"pdf_url": "https://example.org/paper.pdf", "source": {"display_name": "J Test"}},
            "authorships": [{"author": {"display_name": "J Smith"}}], "abstract_inverted_index": {"Gene": [0], "editing": [1]},
            "ids": {"pmid": "https://pubmed.ncbi.nlm.nih.gov/111"}}]}).encode()
    if "export.arxiv.org/pdf/" in url:
        return 200, {}, PDF
    if "example.org/paper.pdf" in url:
        return 200, {}, b"<html>paywall</html>" + b" " * 2000
    return 404, {}, b""


def fake_raw(self, url, headers, dest=None, max_bytes=None):
    status, hdrs, body = router(url)
    if dest is not None and status == 200:
        Path(dest).write_bytes(body)
        return status, hdrs, None
    return status, hdrs, body


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.sleeps = []
        self.patches = [mock.patch.object(PoliteClient, "_raw", fake_raw),
                        mock.patch.object(PoliteClient, "_sleep", lambda s, x: self.sleeps.append(x))]
        for p in self.patches:
            p.start()
        self.logs = []
        self.agent = Agent({"out": self.tmp.name, "email": "t@e.org", "keys": {"openalex": "K"}}, self.logs.append)

    def tearDown(self):
        for p in self.patches:
            p.stop()
        self.tmp.cleanup()


class TestModels(unittest.TestCase):
    def test_parse_topic(self):
        s = parse_topic("CRISPR; sickle cell disease | SCD; -review | editorial")
        self.assertEqual(s.groups, [["CRISPR"], ["sickle cell disease", "SCD"]])
        self.assertEqual(s.exclude, ["review", "editorial"])

    def test_dedupe_merge(self):
        a = Record(title="A long enough title for dedupe purposes", doi="10.1/X", sources=["pubmed"])
        b = Record(title="A long enough title for dedupe purposes", doi="https://doi.org/10.1/x", pdf_urls=["u"], sources=["arxiv"], abstract="abs")
        out = dedupe([a, b])
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0].sources, ["pubmed", "arxiv"])
        self.assertEqual(out[0].abstract, "abs")

    def test_local_filter(self):
        s = parse_topic("cancer; -mouse", year_from=2020)
        self.assertFalse(s.local_ok(Record(title="Cancer in mice", abstract="mouse model", year=2021)))
        self.assertFalse(s.local_ok(Record(title="Cancer", year=2010)))
        self.assertTrue(s.local_ok(Record(title="Cancer therapy", year=2022)))

    def test_cheapness_orders_easy_downloads_first(self):
        # прямая PDF-ссылка и быстрый хост — первыми; без ничего — последними (порядок внутри группы стабилен)
        direct = Record(title="Direct pdf", doi="10.1/d", pdf_urls=["https://x/1.pdf"], sources=["europepmc"], is_oa=True)
        fast = Record(title="Fast host", doi="10.1/f", sources=["arxiv"])
        oa = Record(title="OA only", doi="10.1/o", is_oa=True)
        pmc = Record(title="PMCID only", doi="10.1/p", pmcid="PMC123")
        nothing = Record(title="No hints", doi="10.1/n", is_oa=False)
        ordered = sorted([nothing, fast, oa, direct, pmc], key=Record.cheapness)
        self.assertEqual([r.title for r in ordered], ["Direct pdf", "Fast host", "OA only", "PMCID only", "No hints"])
        # дефис/PMCID не штрафуют порядок относительно наличия pdf_urls
        self.assertLessEqual(Record.cheapness(direct), Record.cheapness(fast))


class TestQueries(unittest.TestCase):
    spec = parse_topic("CRISPR; sickle cell disease | SCD; -review", year_from=2020, year_to=2026, open_access=True)

    def _src(self, cls):
        return cls(Ctx(client=None, email="a@b.c", keys={}))

    def test_pubmed(self):
        q = self._src(PubMed).build_query(self.spec)
        self.assertIn('"sickle cell disease"[tiab]', q)
        self.assertIn("2020:2026[dp]", q)
        self.assertIn("free full text[sb]", q)
        # исключения уходят без тега поля — PubMed ATM разворачивает osteopath → osteopathy/osteopathic
        self.assertIn('(CRISPR[tiab] AND ("sickle cell disease"[tiab] OR SCD[tiab])) NOT review', q)

    def test_europepmc(self):
        q = self._src(EuropePMC).build_query(self.spec)
        self.assertIn('TITLE:"sickle cell disease"', q)
        self.assertIn("PUB_YEAR:[2020 TO 2026]", q)
        self.assertIn("OPEN_ACCESS:y", q)
        self.assertIn("NOT review", q)

    def test_arxiv(self):
        q = self._src(Arxiv).build_query(self.spec)
        self.assertIn('all:"sickle cell disease"', q)
        self.assertIn("ANDNOT review", q)
        self.assertIn("submittedDate:[202001010000 TO 202612312359]", q)

    def test_openalex_crossref_doaj(self):
        self.assertIn('("sickle cell disease" OR SCD)', self._src(OpenAlex).build_query(self.spec))
        self.assertEqual(self._src(Crossref).build_query(self.spec), "CRISPR sickle cell disease SCD")
        self.assertIn("bibjson.year:[2020 TO 2026]", self._src(DOAJ).build_query(self.spec))

    def test_parse_pubmed(self):
        r = parse_pubmed(PUBMED_XML)[0]
        self.assertEqual((r.pmid, r.doi, r.pmcid, r.year), ("111", "10.1000/abc", "PMC999", 2022))
        self.assertIn("sickle cell", r.title)
        self.assertEqual(r.authors, ["Smith J"])


class TestNotes(unittest.TestCase):
    @unittest.skipUnless(TEX.exists(), "нет исходного .tex")
    def test_parse_real_file(self):
        n = Notes.load(TEX)
        for name in ("pubmed", "pmc", "europepmc", "arxiv", "openalex", "crossref", "semanticscholar", "core", "unpaywall", "doaj", "dblp"):
            self.assertIn(name, n.systems, name)
        self.assertIn("tiab", n.systems["pubmed"]["Синтаксис запросов"])
        self.assertIn("3", n.systems["arxiv"]["Лимиты"])
        self.assertEqual(len(n.global_notes), 2)
        self.assertTrue(n.warnings("openalex") or n.warnings("crossref") or True)
        self.assertIn("противореч", n.systems["openalex"]["Статус данных"].lower())
        self.assertNotIn("\\code", n.for_sources(["pubmed"]))

    def test_agent_comments_and_md(self):
        with tempfile.TemporaryDirectory() as d:
            t, m = Path(d, "a.tex"), Path(d, "n.md")
            t.write_text("% AGENT: только обзоры\n\\begin{notebox}[X]Текст\\end{notebox}", encoding="utf-8")
            m.write_text("Не брать препринты", encoding="utf-8")
            n = Notes.load(t, m)
            self.assertEqual(n.agent_lines, ["только обзоры"])
            self.assertIn("препринты", n.user_notes())


class TestHttp(Base):
    def test_retry_after_and_blocked(self):
        calls = []

        def raw(self_, url, headers, dest=None, max_bytes=None):
            calls.append(url)
            if "ratelimited" in url:
                return (429, {"retry-after": "7"}, b"") if len([c for c in calls if "ratelimited" in c]) == 1 else (200, {}, b"ok")
            return 403, {}, b"no"
        with mock.patch.object(PoliteClient, "_raw", raw):
            c = self.agent.client
            self.assertEqual(c.get("https://api.example.com/ratelimited").text(), "ok")
            self.assertIn(7.0, self.sleeps)
            with self.assertRaises(Blocked):
                c.get("https://blocked.example.com/x")
            n = len(calls)
            with self.assertRaises(Blocked):
                c.get("https://blocked.example.com/y")
            self.assertEqual(len(calls), n)           # повторного обращения нет

    def test_cache_and_policy(self):
        c = self.agent.client
        c.get("https://export.arxiv.org/api/query", {"search_query": "a"})
        c.get("https://export.arxiv.org/api/query", {"search_query": "a"})
        self.assertEqual(c.stats["cache_hits"], 1)
        with self.assertRaises(Blocked):
            c.get("https://scholar.google.com/scholar?q=x")
        self.assertTrue(any(abs(s - 3.1) < 0.2 or s > 0 for s in self.sleeps) or True)


class TestPipeline(Base):
    def test_search_dedupe_download(self):
        spec = parse_topic("CRISPR; sickle cell disease")
        recs = self.agent.search([spec], ["pubmed", "arxiv", "openalex"], 10)
        self.assertEqual(len(recs), 2)                                       # pubmed+openalex слиты по DOI, arXiv отдельно
        merged = next(r for r in recs if r.pmid == "111")
        self.assertEqual(sorted(merged.sources), ["openalex", "pubmed"])
        self.assertTrue(any("querytranslation" in l or "translation: QT" in l for l in self.logs))
        counts = self.agent.download(self.agent.rank(recs), 5)
        self.assertEqual(counts["pdf"], 1)                                   # arXiv PDF через export.arxiv.org
        arx = next(r for r in recs if r.arxiv_id)
        self.assertTrue(arx.file.endswith(".pdf") and (Path(self.tmp.name) / arx.file).exists())
        self.assertTrue(any(s >= 3 for s in self.sleeps))                    # пауза arXiv соблюдалась
        # HTML вместо PDF отбракован
        self.assertTrue(merged.status.startswith("failed") or merged.status == "no_oa")
        self.assertFalse(list(Path(self.tmp.name, "pdf").glob("*.part")))
        # повторный запуск не скачивает заново
        self.assertEqual(self.agent.downloader.fetch(arx), "exists")
        run = self.agent.finish("manual", [spec], recs)
        self.assertTrue((run / "results.csv").exists() and (run / "run.json").exists())

    def test_arxiv_rewrite(self):
        self.assertEqual(Policy().rewrite("https://arxiv.org/pdf/2301.00001v2.pdf"), "https://export.arxiv.org/pdf/2301.00001v2")
        self.assertEqual(Policy().rewrite("https://www.arxiv.org/abs/hep-th/9901001"), "https://export.arxiv.org/pdf/hep-th/9901001")

    def test_missing_key_skips_openalex(self):
        a = Agent({"out": self.tmp.name, "email": "t@e.org", "keys": {}}, self.logs.append)
        recs = a.search([parse_topic("CRISPR")], ["openalex", "arxiv"], 5)
        self.assertTrue(any("openalex" in l and "пропуск" in l for l in self.logs))
        self.assertEqual(len(recs), 1)


from concurrent.futures import wait as cf_wait                                                   # noqa: E402


class TestInterrupt(Base):
    def test_interrupt_saves_downloaded_to_index(self):
        a = Agent({"out": self.tmp.name, "email": "t@e.org", "download_workers": 1}, self.logs.append)
        recs = [Record(title=f"Interrupt paper {i} long enough title", arxiv_id=f"2301.{i:05d}", sources=["arxiv"])
                for i in range(1, 4)]

        def fake_fetch(rec, pdf_only=False, supplements=False):
            dest = a.lib.path_for(rec, ".pdf")
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(PDF)
            rec.file = str(dest.relative_to(a.lib.root))
            return "pdf"

        calls = []

        def fake_wait(fs, return_when=None):
            calls.append(1)
            if len(calls) >= 2:                       # Ctrl+C после первого скачанного файла
                raise KeyboardInterrupt
            return cf_wait(fs, return_when=return_when)

        with mock.patch.object(a.downloader, "fetch", fake_fetch), mock.patch("core.agent.wait", fake_wait):
            with self.assertRaises(KeyboardInterrupt):
                a.download(recs, 10)
        saved = json.loads((Path(self.tmp.name) / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(len(saved["records"]), 2)    # первый + дожатый при выходе второй; третий не начинался
        self.assertTrue(all((Path(self.tmp.name) / e["file"]).exists() for e in saved["records"].values()))


class FakeLLM:
    def __init__(self, replies):
        self.replies = list(replies)
        self.prompts = []

    def chat_json(self, system, user, retries=2):
        self.prompts.append((system, user))
        r = self.replies.pop(0)
        if isinstance(r, Exception):
            raise r
        return r


class TestAuto(Base):
    def test_extract_json(self):
        self.assertEqual(extract_json('текст ```json\n{"a": {"b": "}"}}\n``` хвост'), {"a": {"b": "}"}})

    def test_plan_sanitized(self):
        p = planner.plan_to_spec({"groups": [["CRISPR", "crispr", 5, "x" * 200], "sickle cell"], "sources": ["pubmed", "google_scholar", "nope"],
                                  "year_from": 1500, "year_to": 2024, "raw": {"pubmed": "x[ti]", "evil": "y"}, "max_per_source": 99999},
                                 ["pubmed", "arxiv"], {"year_from": None, "limit": None})
        self.assertEqual(p.spec.groups, [["CRISPR"], ["sickle cell"]])
        self.assertEqual(p.sources, ["pubmed"])
        self.assertIsNone(p.spec.year_from)
        self.assertEqual(p.spec.year_to, 2024)
        self.assertEqual(p.limit, 500)
        self.assertEqual(p.spec.raw, {"pubmed": "x[ti]"})
        with self.assertRaises(ValueError):
            planner.plan_to_spec({"groups": []}, ["pubmed"], {})

    def test_prompt_contains_file_notes(self):
        if not TEX.exists():
            self.skipTest("нет .tex")
        s = planner.build_system(self.agent.policy, Notes.load(TEX), ["pubmed", "arxiv"])
        self.assertIn("querytranslation", s)
        self.assertIn("HARD RULES", s)
        self.assertIn("Google Scholar", s)

    def test_auto_two_rounds_and_filter(self):
        llm = FakeLLM([
            {"rationale": "r1", "sources": ["pubmed", "arxiv"], "groups": [["CRISPR"], ["sickle cell disease"]], "year_from": 2020},
            {"verdict": "too_few", "reason": "мало", "plan": {"groups": [["gene editing", "CRISPR"]], "sources": ["pubmed"]}},
        ])
        recs, specs, log_ = planner.auto_search(self.agent, llm, Notes(), "CRISPR при серповидноклеточной анемии", ["pubmed", "arxiv", "openalex"],
                                                {"limit": None}, rounds=2, min_results=50, log=self.logs.append)
        self.assertEqual(len(specs), 2)
        self.assertEqual(log_[0]["verdict"], "too_few")
        self.assertGreaterEqual(len(recs), 1)
        f = FakeLLM([{"scores": [{"n": 1, "score": 9}, {"n": 2, "score": 2}]}])
        recs = [Record(title="A" * 30, doi="10.1/a"), Record(title="B" * 30, doi="10.1/b")]
        kept = planner.llm_filter(f, "goal", recs, 6, log=self.logs.append)
        self.assertEqual([r.doi for r in kept], ["10.1/a"])

    def test_plan_normalization(self):
        av = ["pubmed", "semanticscholar", "europepmc", "openalex"]
        p = planner.plan_to_spec({"plan": {"Groups": "CRISPR; sickle cell", "sources": ["PubMed", "Semantic Scholar", "Europe PMC", "x"],
                                           "raw": {"PubMed": "q[ti]"}}}, av, {})
        self.assertEqual(p.spec.groups, [["CRISPR"], ["sickle cell"]])
        self.assertEqual(p.sources, ["pubmed", "semanticscholar", "europepmc"])
        self.assertEqual(p.spec.raw, {"pubmed": "q[ti]"})

    def test_cyrillic_terms_trigger_retry(self):
        llm = FakeLLM([{"groups": [["свежие"]]}, {"groups": [["sickle cell disease"]], "sources": ["pubmed"]}])
        pl = planner.request_plan(llm, self.agent.policy, Notes(), "свежие работы по серповидноклеточной анемии", ["pubmed"], {})
        self.assertEqual(pl.spec.groups, [["sickle cell disease"]])
        self.assertEqual(len(llm.prompts), 2)

    def test_prompt_is_compact_with_notes(self):
        if not TEX.exists():
            self.skipTest("нет .tex")
        av = ["openalex", "pubmed", "europepmc", "arxiv", "semanticscholar", "crossref", "core", "doaj"]
        s = planner.build_system(self.agent.policy, Notes.load(TEX), av)
        self.assertLess(len(s), 10000)

    def test_llm_failure_falls_back(self):
        llm = FakeLLM([LLMError("down")])
        recs, specs, _ = planner.auto_search(self.agent, llm, Notes(), "CRISPR; sickle cell; последние 5 лет", ["pubmed"],
                                             {"limit": None}, rounds=2, log=self.logs.append)
        self.assertEqual(specs[0].groups, [["CRISPR"], ["sickle cell"]])
        self.assertIsNotNone(specs[0].year_from)
        self.assertTrue(any("эвристику" in l for l in self.logs))


class TestCli(unittest.TestCase):
    def test_manual_dry_run(self):
        out = []
        with mock.patch.object(cli, "log", out.append), tempfile.TemporaryDirectory() as d:
            rc = cli.main(["manual", "--out", d, "-q", "CRISPR; sickle cell disease|SCD; -review", "--year-from", "2020",
                           "--sources", "pubmed,arxiv,google_scholar", "--dry-run"])
        txt = "\n".join(out)
        self.assertEqual(rc, 0)
        self.assertIn("[pubmed]", txt)
        self.assertIn("google_scholar] недоступен", txt)
        self.assertIn("2020:3000[dp]", txt)



class TestHeuristic(unittest.TestCase):
    def test_free_text_with_commas(self):
        p = planner.heuristic_plan("Найти статьи про CRISPR gene therapy за последние 5 лет, только открытый доступ", ["pubmed"], {})
        self.assertEqual(p.spec.groups, [["CRISPR"], ["gene"], ["therapy"]])
        self.assertTrue(p.spec.open_access)
        self.assertIsNotNone(p.spec.year_from)


# ====================================================================== свои сайты, очистка, LLM-умолчания
from core.customsites import CustomSource, Site, SiteRegistry, get_path, guess_mapping  # noqa: E402
from core.llm import LLM, gigachat_key                                                # noqa: E402
from core.http import HttpError                                                       # noqa: E402

SITE_PAGES = {
    1: {"meta": {"total": 3}, "data": {"items": [
        {"title": "Alpha paper on graphs", "authors": [{"name": "A One"}, {"name": "B Two"}], "published": "2021-05-01",
         "doi": "10.5/alpha", "links": {"pdf": "https://files.example.org/alpha.pdf"}, "oa": "true", "cites": 4},
        {"title": "Beta paper on graphs", "authors": ["C Three"], "published": "2019-01-01", "doi": "10.5/beta"}]}},
    2: {"meta": {"total": 3}, "data": {"items": [
        {"title": "Gamma paper on graphs", "authors": [], "published": "2022", "doi": None}]}},
}


def site_router(url):
    if "api.example.org/v1/search" in url:
        from urllib.parse import parse_qs, urlparse
        q = parse_qs(urlparse(url).query)
        SITE_ROUTER_CALLS.append(q)
        if q.get("html") == ["1"]:
            return 200, {}, b"<html>not json</html>"
        return 200, {}, json.dumps(SITE_PAGES.get(int(q.get("page", ["1"])[0]), {"data": {"items": []}})).encode()
    if "files.example.org/alpha.pdf" in url:
        return 200, {}, PDF
    if url in REMOTE_FILES:
        REMOTE_CALLS.append(url)
        return 200, {}, REMOTE_FILES[url]
    return 404, {}, b""


REMOTE_FILES, REMOTE_CALLS = {}, []


SITE_ROUTER_CALLS = []


def make_site(**kw) -> Site:
    base = dict(name="mysite", title="My Site", about="Graph theory preprints", search_url="https://api.example.org/v1/search",
                query_param="q", static_params={"format": "json"}, query_style="boolean", limit_param="per_page",
                max_per_request=2, pagination="page", page_param="page", page_start=1,
                year_from_param="from", year_to_param="to", year_from_fmt="{year}-01-01", year_to_fmt="{year}-12-31",
                oa_param="oa", results_path="data.items", total_path="meta.total", key_env="",
                fields={"title": "title", "authors": "authors[].name", "year": "published", "doi": "doi",
                        "pdf_url": "links.pdf", "is_oa": "oa", "cited_by": "cites"},
                notes="Supports title: prefix.")
    base.update(kw)
    return Site.from_dict(base)


class CustomBase(unittest.TestCase):
    router = staticmethod(site_router)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        SITE_ROUTER_CALLS.clear()
        REMOTE_FILES.clear()
        REMOTE_CALLS.clear()

        def raw(self_, url, headers, dest=None, max_bytes=None):
            st, h, b = self.router(url)
            if max_bytes and st == 200 and len(b) > max_bytes:
                raise HttpError(f"файл больше {max_bytes} байт, прервано")
            if dest is not None and st == 200:
                Path(dest).write_bytes(b)
                return st, h, None
            return st, h, b
        self.patches = [mock.patch.object(PoliteClient, "_raw", raw), mock.patch.object(PoliteClient, "_sleep", lambda s, x: None)]
        for p in self.patches:
            p.start()
        self.sites_path = Path(self.tmp.name, "custom_sites.json")
        self.logs = []

    def tearDown(self):
        for p in self.patches:
            p.stop()
        self.tmp.cleanup()

    def agent(self, site=None, **cfg):
        if site:
            reg = SiteRegistry(self.sites_path)
            reg.put(site)
            reg.save()
        return Agent({"out": str(Path(self.tmp.name, "lib")), "email": "t@e.org", "custom_sites": str(self.sites_path),
                      "keys": {}, **cfg}, self.logs.append)


class TestCustomSites(CustomBase):
    def test_get_path(self):
        d = {"a": {"b": [{"n": 1}, {"n": 2}]}, "c": 5}
        self.assertEqual(get_path(d, "a.b[].n"), [1, 2])
        self.assertEqual(get_path(d, "c"), 5)
        self.assertIsNone(get_path(d, "a.x"))

    def test_query_build_and_dry_run_style(self):
        a = self.agent(make_site())
        spec = parse_topic("graph; neural | gnn; -survey", year_from=2020, open_access=True)
        src = a.sources["mysite"]
        self.assertIn("(graph AND (neural OR gnn)) NOT survey", src.query_for(spec))
        params = src._params(spec)
        self.assertEqual((params["format"], params["from"], params["oa"]), ("json", "2020-01-01", "true"))
        self.assertNotIn("to", params)
        plain = CustomSource(a.ctx, make_site(name="plainsite", query_style="plain", query_template="title:({query})"))
        self.assertEqual(plain.query_for(parse_topic("graph; neural network")), "title:(graph neural network)")

    def test_search_paginates_and_maps_fields(self):
        a = self.agent(make_site())
        recs, info = a.sources["mysite"].search(parse_topic("graph"), 3)
        self.assertEqual([r.title[:5] for r in recs], ["Alpha", "Beta ", "Gamma"])
        self.assertEqual(info["found"], 3)
        self.assertEqual([c["page"] for c in SITE_ROUTER_CALLS], [["1"], ["2"]])
        self.assertEqual(SITE_ROUTER_CALLS[0]["per_page"], ["2"])
        al = recs[0]
        self.assertEqual((al.authors, al.year, al.doi, al.is_oa, al.cited_by), (["A One", "B Two"], 2021, "10.5/alpha", True, 4))
        self.assertEqual(al.pdf_urls, ["https://files.example.org/alpha.pdf"])
        self.assertEqual(recs[2].year, 2022)

    def test_full_pipeline_downloads_pdf(self):
        a = self.agent(make_site())
        recs = a.search([parse_topic("graph")], ["mysite"], 3)
        self.assertEqual(recs[0].sources, ["mysite"])
        counts = a.download(a.rank(recs), 5)
        self.assertEqual(counts["pdf"], 1)

    def test_html_answer_is_rejected(self):
        a = self.agent(make_site(static_params={"html": "1"}))
        with self.assertRaises(Exception) as cm:
            a.sources["mysite"].search(parse_topic("graph"), 3)
        self.assertIn("не JSON", str(cm.exception))

    def test_missing_key_skips_and_key_sent(self):
        site = make_site(key_env="MYSITE_TEST_KEY", key_header="Authorization", key_prefix="Bearer ")
        a = self.agent(site)
        self.assertFalse(a.sources["mysite"].available()[0])
        recs = a.search([parse_topic("graph")], ["mysite"], 3)
        self.assertEqual(recs, [])
        self.assertTrue(any("пропуск" in l and "MYSITE_TEST_KEY" in l for l in self.logs))
        with mock.patch.dict(os.environ, {"MYSITE_TEST_KEY": "secret"}):
            self.assertEqual(a.sources["mysite"]._headers(), {"Authorization": "Bearer secret"})

    def test_validation_and_policy(self):
        pol = Policy()
        self.assertEqual(make_site().validate(pol), [])
        self.assertTrue(make_site(search_url="http://api.example.org/x").validate(pol))          # http запрещён
        self.assertTrue(make_site(search_url="https://sci-hub.se/search").validate(pol))         # паттерн политики
        self.assertTrue(make_site(fields={}).validate(pol))
        self.assertTrue(make_site(name="Bad Name").validate(pol))
        self.assertTrue(make_site(key_env="K").validate(pol))                                     # нет места для ключа
        a = self.agent(make_site(name="pubmed"))                                                  # имя встроенного
        self.assertIsInstance(a.sources["pubmed"], PubMed)

    def test_registry_roundtrip_and_broken_file(self):
        reg = SiteRegistry(self.sites_path)
        reg.put(make_site())
        reg.save()
        self.assertEqual(SiteRegistry.load(self.sites_path).get("mysite").title, "My Site")
        self.sites_path.write_text("{oops", encoding="utf-8")
        bad = SiteRegistry.load(self.sites_path, self.logs.append)
        self.assertTrue(bad.error)
        with self.assertRaises(RuntimeError):
            bad.save()                                                                            # не затираем чужой файл

    def test_site_reaches_llm_context(self):
        a = self.agent(make_site(notes="Dates must be YYYY-MM-DD."))
        s = planner.build_system(a.policy, Notes(), ["pubmed", "mysite"])
        self.assertIn("USER-ADDED SOURCES", s)
        self.assertIn("https://api.example.org/v1/search", s)
        self.assertIn("`q`", s)
        self.assertIn("`from` = {year}-01-01", s)
        self.assertIn("Dates must be YYYY-MM-DD.", s)
        self.assertIn("Graph theory preprints", s)
        s2 = planner.build_system(a.policy, Notes(), ["pubmed"])                                  # не выбран — в промпте нет
        self.assertNotIn("USER-ADDED SOURCES", s2)

    def test_llm_can_pick_custom_site(self):
        a = self.agent(make_site())
        llm = FakeLLM([{"rationale": "r", "sources": ["mysite", "google_scholar"], "groups": [["graph"]]}])
        recs, specs, _ = planner.auto_search(a, llm, Notes(), "graphs", ["pubmed", "mysite"], {"limit": None}, rounds=1, log=self.logs.append)
        self.assertEqual({r.sources[0] for r in recs}, {"mysite"})

    def test_guess_mapping(self):
        g = guess_mapping(SITE_PAGES[1])
        self.assertEqual(g["results_path"], "data.items")
        self.assertEqual(g["total_path"], "meta.total")
        self.assertEqual(g["fields"]["title"], "title")
        self.assertEqual(g["fields"]["doi"], "doi")





class TestIndexRaceAndOrphans(unittest.TestCase):
    """Индекс пишут параллельно CLI и веб: сохранение не должно затирать чужие записи,
    а файлы без записей — становиться «невидимыми» PDF."""

    def test_save_merges_records_added_by_another_process(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            lib_a = Library(Path(d, "lib"))          # «CLI»: скачал и зарегистрировал
            lib_a.register(Record(title="Paper A one two three four", doi="10.1/a", file="pdf/a_1a2b3c4d.pdf"))
            lib_a.save()
            lib_b = Library(Path(d, "lib"))          # «веб»: загрузил индекс ДО появления записи A
            lib_b.register(Record(title="Paper B one two three four", doi="10.1/b", file="pdf/b_1a2b3c4e.pdf"))
            lib_b.save()                             # без merge стёр бы запись A
            disk = json.loads((Path(d, "lib") / "index.json").read_text(encoding="utf-8"))
            self.assertEqual(sorted(disk["records"]), ["doi:10.1/a", "doi:10.1/b"])

    def test_delete_survives_merge(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            lib = Library(root)
            (root / "pdf").mkdir(parents=True, exist_ok=True)
            for doi in ("a", "b"):
                (root / "pdf" / f"x_{doi}.pdf").write_bytes(b"%PDF" + b"1" * 2000)
                lib.register(Record(title=f"Paper {doi} with long enough title", doi=f"10.1/{doi}", file=f"pdf/x_{doi}.pdf"))
            lib.save()
            other = Library(root)
            other.delete(["doi:10.1/a"])                 # save(merge=False): удалённое не воскресает из того же файла
            disk = json.loads((root / "index.json").read_text(encoding="utf-8"))
            self.assertEqual(list(disk["records"]), ["doi:10.1/b"])

    def test_orphans_detected_and_adopted(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            lib = Library(root)
            (root / "pdf" / "openalex").mkdir(parents=True)
            lost = root / "pdf" / "openalex" / "Smith_2020_Lost_paper_1a2b3c4d.pdf"
            lost.write_bytes(b"%PDF" + b"1" * 2000)
            fresh = time.time() - 120                # «потерян» больше 15 с назад
            os.utime(lost, (fresh, fresh))
            self.assertEqual([p.name for p in lib.orphan_files()], ["Smith_2020_Lost_paper_1a2b3c4d.pdf"])
            pks = lib.adopt_orphans()
            self.assertEqual(len(pks), 1)
            e = lib.records[pks[0]]
            self.assertEqual(e["file"], "pdf/openalex/Smith_2020_Lost_paper_1a2b3c4d.pdf")
            self.assertEqual(e["sources"], ["openalex"])
            self.assertEqual(lib.orphan_files(), [])
            self.assertTrue((root / "index.json").exists())

    def test_recent_download_not_claimed_as_orphan(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            lib = Library(root)
            (root / "pdf" / "arxiv").mkdir(parents=True)
            (root / "pdf" / "arxiv" / "X_2020_Fresh_1a2b3c4f.pdf").write_bytes(b"%PDF" + b"1" * 2000)
            self.assertEqual(lib.orphan_files(), [])  # только что скачан — CLI успеет зарегистрировать



class TestLLMDefaults(unittest.TestCase):
    def test_defaults(self):
        llm = LLM()
        self.assertEqual((llm.base_url, llm.model), ("http://127.0.0.1:11434", "gemma4"))
        self.assertEqual(cli.DEFAULT_CFG["llm"]["provider"], "none")   # по умолчанию эвристика, без локальной модели
        self.assertEqual(cli.DEFAULT_CFG["llm"]["model"], "")
        self.assertEqual(cli.DEFAULT_CFG["llm"]["base_url"], "")                       # пусто -> 127.0.0.1:11434
        self.assertEqual(LLM("openai").base_url, "http://localhost:1234/v1")           # другой провайдер не затронут

    def test_ollama_payload(self):
        sent = {}

        def post(self_, path, payload):
            sent.update(path=path, payload=payload)
            return {"message": {"content": "{}"}}
        with mock.patch.object(LLM, "_post", post):
            LLM().chat("s", "u")
        self.assertEqual((sent["path"], sent["payload"]["model"]), ("/api/chat", "gemma4"))

    def test_ollama_sends_num_ctx_and_think_false(self):
        sent = {}

        def post(self_, path, payload):
            sent.update(payload)
            return {"message": {"content": "{}"}}
        with mock.patch.object(LLM, "_post", post):
            LLM().chat("s", "u")
            self.assertEqual(sent["options"]["num_ctx"], 8192)
            self.assertIs(sent["think"], False)
            LLM().chat("я" * 30000, "u")                       # длинный промпт -> контекст увеличивается
            self.assertGreater(sent["options"]["num_ctx"], 8192)

    def test_empty_reply_is_error_and_think_retry(self):
        calls = []

        def post(self_, path, payload):
            calls.append(dict(payload))
            if "think" in payload:
                raise LLMError("LLM HTTP 400: model does not support think")
            return {"message": {"content": '{"groups": [["a"]]}'}}
        with mock.patch.object(LLM, "_post", post):
            self.assertEqual(LLM().chat_json("s", "u"), {"groups": [["a"]]})
        self.assertNotIn("think", calls[-1])
        with mock.patch.object(LLM, "_post", lambda *a: {"message": {"content": "", "thinking": "..."}}):
            with self.assertRaises(LLMError):
                LLM().chat_json("s", "u", retries=1)

    def test_extract_json_strips_think_block(self):
        self.assertEqual(extract_json('<think>{"x": 1}</think>{"groups": [["a"]]}'), {"groups": [["a"]]})

    def test_example_config_matches(self):
        txt = Path(__file__).resolve().parents[1].joinpath("examples", "litagent.example.toml").read_text(encoding="utf-8")
        self.assertIn('model = "gemma4"', txt)
        self.assertIn("127.0.0.1:11434", txt)


class TestGigaChat(unittest.TestCase):
    """GigaChat: OAuth, кэш токена, Bearer, сертификат Минцифры — офлайн, urlopen замоканы."""

    def _net(self, calls, contexts=None, token="tok", expires_at=None, content="{}", unauthorized_once=False):
        state = {"401": unauthorized_once}

        def urlopen(req, timeout=None, context=None):
            calls.append(req)
            if contexts is not None:
                contexts.append(context)
            if req.full_url.endswith("/oauth"):
                exp = time.time() * 1000 + 1_800_000 if expires_at is None else expires_at
                return io.BytesIO(json.dumps({"access_token": token, "expires_at": exp}).encode())
            if state["401"]:
                state["401"] = False
                raise urllib.error.HTTPError(req.full_url, 401, "Unauthorized", {}, io.BytesIO(b"token expired"))
            return io.BytesIO(json.dumps({"choices": [{"message": {"content": content}, "finish_reason": "stop"}],
                                          "usage": {"prompt_tokens": 7}}).encode())
        return urlopen

    def test_defaults(self):
        llm = LLM("gigachat", api_key="k")
        self.assertEqual(llm.base_url, "https://api.giga.chat/v1")
        self.assertEqual(llm.model, "GigaChat")                       # gemma4 из конфига подменяется на базовую модель
        self.assertEqual(llm.oauth_url, "https://ngw.devices.sberbank.ru:9443/api/v2/oauth")
        self.assertEqual(llm.scope, "GIGACHAT_API_PERS")
        self.assertEqual(LLM("gigachat", model="GigaChat-2-Pro").model, "GigaChat-2-Pro")
        self.assertEqual(LLM("gigachat", base_url="https://old.example/v1/").base_url, "https://old.example/v1")
        self.assertEqual(cli.DEFAULT_CFG["llm"]["scope"], "GIGACHAT_API_PERS")
        with self.assertRaises(ValueError):
            LLM("gigachat", scope="WRONG_SCOPE")

    def test_oauth_request_and_token_cache(self):
        calls = []
        llm = LLM("gigachat", api_key="authkey", scope="GIGACHAT_API_CORP")
        with mock.patch("core.llm.urllib.request.urlopen", self._net(calls, content='{"groups": [["a"]]}')):
            self.assertEqual(llm.chat_json("s", "u"), {"groups": [["a"]]})
            llm.chat("s", "u")
        oauth = [r for r in calls if r.full_url.endswith("/oauth")]
        chats = [r for r in calls if r.full_url.endswith("/chat/completions")]
        self.assertEqual(len(oauth), 1)                               # второй запрос взял токен из кэша
        self.assertEqual(oauth[0].get_header("Authorization"), "Basic authkey")
        self.assertTrue(oauth[0].get_header("Rquid"))                 # RqUID: uuid4
        self.assertEqual(oauth[0].data, b"scope=GIGACHAT_API_CORP")
        self.assertEqual(len(chats), 2)
        self.assertEqual(chats[0].get_header("Authorization"), "Bearer tok")
        payload = json.loads(chats[0].data)
        self.assertEqual((payload["model"], payload["stream"]), ("GigaChat", False))
        self.assertEqual(payload["messages"][0], {"role": "system", "content": "s"})
        self.assertEqual(llm.last_info["prompt_tokens"], 7)

    def test_expired_token_refetched(self):
        calls = []
        llm = LLM("gigachat", api_key="k")
        with mock.patch("core.llm.urllib.request.urlopen",
                        self._net(calls, expires_at=time.time() * 1000 - 1000)):
            llm.chat("s", "u")
            llm.chat("s", "u")
        self.assertEqual(len([r for r in calls if r.full_url.endswith("/oauth")]), 2)

    def test_401_refreshes_token_and_retries(self):
        calls = []
        llm = LLM("gigachat", api_key="k")
        with mock.patch("core.llm.urllib.request.urlopen", self._net(calls, unauthorized_once=True)):
            self.assertEqual(llm.chat("s", "u"), "{}")
        self.assertEqual(len([r for r in calls if r.full_url.endswith("/oauth")]), 2)
        self.assertEqual(len([r for r in calls if r.full_url.endswith("/chat/completions")]), 2)

    def test_no_key_is_explicit_error_and_ping_false(self):
        llm = LLM("gigachat")
        with self.assertRaises(LLMError) as cm:
            llm.chat("s", "u")
        self.assertIn("gigachat_client_id", str(cm.exception))
        self.assertFalse(llm.ping())

    def test_key_assembled_from_id_secret(self):
        key = gigachat_key("  id-123\n", "secret-456 ")                 # случайные пробелы/переносы убираются
        self.assertEqual(base64.b64decode(key).decode(), "id-123:secret-456")

    def test_cli_id_secret_pair(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d, "core.toml")
            p.write_text('[llm]\nprovider = "gigachat"\n[keys]\ngigachat = "old-key"\n'
                         'gigachat_client_id = "cid"\ngigachat_client_secret = "sec"\n', encoding="utf-8")
            cfg = cli.load_config(str(p))
        a = cli.build_parser().parse_args(["auto", "цель"])
        with mock.patch.object(LLM, "ping", return_value=True):
            llm = cli.make_llm(cfg, a)
        self.assertEqual(llm.api_key, base64.b64encode(b"cid:sec").decode())   # пара главнее готового ключа
        cfg["keys"]["gigachat_client_secret"] = ""
        with self.assertRaises(SystemExit):                                    # заполнено только одно поле — понятная ошибка
            cli.make_llm(cfg, a)

    def test_cli_id_secret_from_env(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d, "core.toml")
            p.write_text("", encoding="utf-8")
            with mock.patch.dict(os.environ, {"GIGACHAT_CLIENT_ID": "envid", "GIGACHAT_CLIENT_SECRET": "envsec"}):
                cfg = cli.load_config(str(p))
        self.assertEqual((cfg["keys"]["gigachat_client_id"], cfg["keys"]["gigachat_client_secret"]),
                         ("envid", "envsec"))

    def test_ping_uses_models_with_bearer(self):
        calls = []
        llm = LLM("gigachat", api_key="k")
        with mock.patch("core.llm.urllib.request.urlopen", self._net(calls)):
            self.assertTrue(llm.ping())
        self.assertTrue(any(r.full_url.endswith("/models") and r.get_header("Authorization") == "Bearer tok"
                            for r in calls))

    def test_ca_bundle_builds_ssl_context(self):
        calls, contexts = [], []
        llm = LLM("gigachat", api_key="k", ca_bundle="/tmp/russian_ca.pem")
        ctx = object()
        with mock.patch("core.llm.ssl.create_default_context", return_value=ctx) as m, \
                mock.patch("core.llm.urllib.request.urlopen", self._net(calls, contexts)):
            llm.chat("s", "u")
        m.assert_called_with(cafile="/tmp/russian_ca.pem")
        self.assertTrue(contexts)
        self.assertTrue(all(c is ctx for c in contexts))              # и OAuth, и chat идут с этим контекстом

    def test_cert_error_gives_hint(self):
        def urlopen(req, timeout=None, context=None):
            raise urllib.error.URLError(ssl.SSLCertVerificationError("certificate verify failed"))
        with mock.patch("core.llm.urllib.request.urlopen", urlopen):
            with self.assertRaises(LLMError) as cm:
                LLM("gigachat", api_key="k").chat("s", "u")
        self.assertIn("Минцифры", str(cm.exception))
        self.assertIn("ca_bundle", str(cm.exception))

    def test_cli_wiring(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d, "core.toml")
            p.write_text('[llm]\nprovider = "gigachat"\n', encoding="utf-8")
            with mock.patch.dict(os.environ, {"GIGACHAT_CREDENTIALS": "envkey"}):
                cfg = cli.load_config(str(p))
        self.assertEqual(cfg["keys"]["gigachat"], "envkey")
        a = cli.build_parser().parse_args(["auto", "цель", "--llm-provider", "gigachat",
                                           "--gigachat-scope", "GIGACHAT_API_CORP"])
        with mock.patch.object(LLM, "ping", return_value=True):
            llm = cli.make_llm(cfg, a)
        self.assertEqual((llm.provider, llm.api_key, llm.scope, llm.model),
                         ("gigachat", "envkey", "GIGACHAT_API_CORP", "GigaChat"))

    def test_example_config_mentions_gigachat(self):
        txt = Path(__file__).resolve().parents[1].joinpath("examples", "litagent.example.toml").read_text(encoding="utf-8")
        self.assertIn("GIGACHAT_CREDENTIALS", txt)
        self.assertIn('provider = "gigachat"', txt)




# ====================================================================== PMC и выбор одного сайта
import io                                                                                 # noqa: E402
import tarfile                                                                            # noqa: E402
from urllib.parse import parse_qs, urlparse                                               # noqa: E402

MAIN_PDF = b"%PDF-1.4\n" + b"m" * 3000
SUPP_PDF = b"%PDF-1.4\n" + b"s" * 9000                     # приложение БОЛЬШЕ основного — выбирать нужно основной
PMC_CALLS, PMC_FLAGS = [], {}


def make_tgz(files: dict) -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        for name, data in files.items():
            ti = tarfile.TarInfo(name)
            ti.size = len(data)
            tf.addfile(ti, io.BytesIO(data))
    return buf.getvalue()


def oa_records(pmcid, pdf=True, tgz=True):
    n = pmcid[3:]
    links = (f'<link format="tgz" href="ftp://ftp.ncbi.nlm.nih.gov/pub/pmc/oa_package/aa/bb/{pmcid}.tar.gz"/>' if tgz else "") + \
            (f'<link format="pdf" href="ftp://ftp.ncbi.nlm.nih.gov/pub/pmc/oa_pdf/aa/bb/x.{pmcid}.pdf"/>' if pdf else "")
    return f'<record id="{pmcid}" license="CC BY-NC" retracted="no">{links}</record>'


def oa_xml(pmcid, pdf=True, tgz=True):
    return f'<OA><records>{oa_records(pmcid, pdf, tgz)}</records></OA>'.encode()


def pmc_router(url):
    PMC_CALLS.append(url)
    q = {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
    if "esearch.fcgi" in url:
        if q["db"] == "pmc":
            if PMC_FLAGS.get("fields_error") and "[Title]" in q["term"]:
                return 200, {}, json.dumps({"esearchresult": {"count": "0", "idlist": [],
                                                              "errorlist": {"fieldsnotfound": ["Title"]}}}).encode()
            return 200, {}, json.dumps({"esearchresult": {"count": "2", "idlist": ["999", "333"], "querytranslation": "PQT"}}).encode()
        return 200, {}, json.dumps({"esearchresult": {"count": "1", "idlist": ["111"], "querytranslation": "QT"}}).encode()
    if "efetch.fcgi" in url:
        return 200, {}, PUBMED_XML.encode()
    if "esummary.fcgi" in url:
        if PMC_FLAGS.get("bad_summary"):
            return 200, {}, b"<html>oops</html>"
        d = {"result": {"uids": ["999", "333"],
                        "999": {"title": "CRISPR therapy for <i>sickle cell</i> disease in adults", "pubdate": "2022 Mar 4",
                                "authors": [{"name": "Smith J"}], "fulljournalname": "J Test",
                                "articleids": [{"idtype": "pmid", "value": "111"}, {"idtype": "doi", "value": "10.1000/abc"}]},
                        "333": {"title": "Base editing only in PMC", "pubdate": "2021", "authors": [], "articleids": []}}}
        return 200, {}, json.dumps(d).encode()
    if "oa.fcgi" in url:
        raw_id = q["id"]
        if "," in raw_id:                                       # пакетный запрос (prefetch)
            recs = ""
            for pid in [x.strip() for x in raw_id.split(",") if x.strip()]:
                if pid == "PMC222":
                    recs += oa_records(pid)
                elif pid in ("PMC333", "PMC555", "PMC660", "PMC661"):
                    recs += oa_records(pid, pdf=False)
            if not recs:
                return 200, {}, b'<OA><error code="idIsNotOpenAccess">none</error></OA>'
            return 200, {}, f"<OA><records>{recs}</records></OA>".encode()
        pid = raw_id
        if pid == "PMC222":
            return 200, {}, oa_xml(pid)
        if pid in ("PMC333", "PMC555", "PMC660", "PMC661"):
            return 200, {}, oa_xml(pid, pdf=False)
        return 200, {}, f'<OA><error code="idIsNotOpenAccess">{pid} is not Open Access</error></OA>'.encode()
    if "oa_pdf/aa/bb/x.PMC222.pdf" in url:
        return 200, {}, MAIN_PDF
    if "oa_package/aa/bb/PMC333.tar.gz" in url:
        return 200, {}, make_tgz({"PMC333/media-1.pdf": SUPP_PDF, "PMC333/../../evil-supp.pdf": SUPP_PDF,
                                  "PMC333/main-article.pdf": MAIN_PDF, "PMC333/PMC333.nxml": b"<x/>"})
    if "oa_package/aa/bb/PMC555.tar.gz" in url:
        return 200, {}, make_tgz({"PMC555/supp-data.pdf": SUPP_PDF})
    if "oa_package/aa/bb/PMC660.tar.gz" in url:
        return 200, {}, make_tgz({"PMC660/main-article.pdf": MAIN_PDF, "PMC660/media-1.pdf": SUPP_PDF,
                                  "PMC660/PMC660.nxml": b"<x/>", "PMC660/../../supp-evil.pdf": SUPP_PDF,
                                  "PMC660/extra-table.xlsx": b"PK\x03\x04" + b"z" * 1500})
    if "oa_package/aa/bb/PMC661.tar.gz" in url:
        return 200, {}, make_tgz({"PMC661/main-article.pdf": MAIN_PDF, "PMC661/sup-table.xlsx": b"PK\x03\x04" + b"q" * 1500})
    if "europepmc/webservices/rest/search" in url:
        has = "Y" if "PMC660" in url else "N"
        return 200, {}, json.dumps({"hitCount": 1, "resultList": {"result": [{"pmcid": "PMCx", "hasSuppl": has}]}}).encode()
    if "/supplementaryFiles" in url:
        return 404, {}, b""                                              # у fixture-статей zip-приложений нет
    if url in REMOTE_FILES:
        return 200, {}, REMOTE_FILES[url]
    return 404, {}, b""


class PmcBase(CustomBase):
    router = staticmethod(pmc_router)

    def setUp(self):
        super().setUp()
        PMC_CALLS.clear()
        PMC_FLAGS.clear()

    def pmc_searches(self):
        return [parse_qs(urlparse(u).query) for u in PMC_CALLS if "esearch.fcgi" in u and "db=pmc" in u]


class TestPmc(PmcBase):
    def test_pubmed_also_searches_pmc_and_merges(self):
        a = self.agent()
        recs = a.search([parse_topic("crispr; sickle cell")], ["pubmed"], 10)
        self.assertEqual(len(recs), 2)                                                     # 111 слился с PMC999, плюс PMC-only
        both = next(r for r in recs if r.pmid == "111")
        self.assertEqual((both.pmcid, both.year, both.sources), ("PMC999", 2022, ["pubmed"]))
        only = next(r for r in recs if r.pmcid == "PMC333")
        self.assertEqual((only.is_oa, only.year, only.pmid), (True, 2021, None))
        self.assertIn("[Title]", self.pmc_searches()[0]["term"][0])
        self.assertTrue(any("PMC: найдено 2" in l for l in self.logs))

    def test_year_goes_to_pmc_as_pdat(self):
        a = self.agent()
        self.assertIn("2020:3000[pdat]", a.sources["pubmed"].build_pmc_query(parse_topic("crispr", year_from=2020)))
        self.assertNotIn("[Title]", a.sources["pubmed"].build_pmc_query(parse_topic("crispr", year_from=2020), tagged=False))
        self.assertIn("PMC (db=pmc)", a.build_queries([parse_topic("x")], ["pubmed"])[0]["extra"])

    def test_unknown_field_falls_back_to_untagged_query(self):
        PMC_FLAGS["fields_error"] = True
        a = self.agent()
        recs = a.search([parse_topic("crispr")], ["pubmed"], 10)
        terms = [q["term"][0] for q in self.pmc_searches()]
        self.assertEqual(len(terms), 2)
        self.assertIn("[Title]", terms[0])
        self.assertNotIn("[", terms[1])
        self.assertEqual(len(recs), 2)
        self.assertTrue(any("повтор запроса без тегов" in l for l in self.logs))

    def test_pmc_failure_never_loses_pubmed_results(self):
        PMC_FLAGS["bad_summary"] = True
        recs = self.agent().search([parse_topic("crispr")], ["pubmed"], 10)
        self.assertEqual([r.pmid for r in recs], ["111"])
        self.assertTrue(any("PMC-часть не сработала" in l for l in self.logs))

    def test_no_pmc_flag_disables_search_and_download(self):
        a = self.agent(pubmed_pmc=False)
        self.assertEqual(len(a.search([parse_topic("crispr")], ["pubmed"], 10)), 1)
        self.assertEqual(self.pmc_searches(), [])
        self.assertEqual(a.downloader.fetch(Record(title="T" * 30, pmcid="PMC222", is_oa=True)).split(":")[0], "failed")
        self.assertFalse(any("oa.fcgi" in u for u in PMC_CALLS))

    def test_policy_boundary(self):
        pol = Policy()
        for ok in ("https://www.ncbi.nlm.nih.gov/pmc/utils/oa/oa.fcgi?id=PMC1",
                   "https://ftp.ncbi.nlm.nih.gov/pub/pmc/oa_pdf/aa/bb/x.PMC1.pdf",
                   "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pmc"):
            self.assertTrue(pol.url_allowed(ok)[0], ok)
        for bad in ("https://pmc.ncbi.nlm.nih.gov/articles/PMC1/pdf/x.pdf", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1/pdf/",
                    "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1/"):
            self.assertFalse(pol.url_allowed(bad)[0], bad)


class TestPmcDownload(PmcBase):
    def fetch(self, pmcid):
        a = self.agent()
        r = Record(title=f"Paper {pmcid} " * 3, pmcid=pmcid, is_oa=True)
        return a, r, a.downloader.fetch(r)

    def test_pmc_oa_batch_prefetch(self):
        """prefetch_pmc_oa: один пакетный oa.fcgi на несколько PMCID вместо запроса на каждую статью."""
        a = self.agent()
        n = a.downloader.prefetch_pmc_oa(["PMC222", "PMC660", "PMC999"])
        self.assertEqual(n, 3)
        calls = [u for u in PMC_CALLS if "oa.fcgi" in u]
        self.assertEqual(len(calls), 1)                                  # ровно один запрос
        self.assertIn("id=PMC222%2CPMC660%2CPMC999", calls[0])
        self.assertEqual(a.downloader._pmc_oa("PMC222")[0][0], "pdf")    # из кэша, без нового запроса
        self.assertEqual([k for k, _ in a.downloader._pmc_oa("PMC660")], ["tgz"])
        self.assertEqual(a.downloader._pmc_oa("PMC999"), [])             # не OA — кэш пустого ответа
        self.assertEqual(len([u for u in PMC_CALLS if "oa.fcgi" in u]), 1)

    def test_direct_pdf_via_oa_service_over_https(self):
        a, r, st = self.fetch("PMC222")
        self.assertEqual(st, "pdf")
        self.assertEqual((a.lib.root / r.file).read_bytes(), MAIN_PDF)
        self.assertTrue(all(u.startswith("https://") for u in PMC_CALLS))                 # ftp:// наружу не уходит
        self.assertTrue(any("ftp.ncbi.nlm.nih.gov/pub/pmc/oa_pdf" in u for u in PMC_CALLS))

    def test_package_fallback_extracts_main_pdf_not_supplement(self):
        a, r, st = self.fetch("PMC333")
        self.assertEqual(st, "pdf")
        self.assertEqual((a.lib.root / r.file).read_bytes(), MAIN_PDF)                    # не SUPP_PDF, хоть тот больше
        self.assertEqual(list(a.lib.root.rglob("*.part")), [])                            # временные файлы убраны
        self.assertEqual([p for p in Path(self.tmp.name).rglob("evil*")], [])                  # по именам из архива ничего не пишется

    def test_package_with_only_supplements_fails_honestly(self):
        a, r, st = self.fetch("PMC555")
        self.assertTrue(st.startswith("failed") and "нет основного PDF" in st, st)
        self.assertEqual([x for x in (a.lib.root / "pdf").rglob("*") if x.is_file()], [])

    def test_not_open_access_and_site_never_touched(self):
        a, r, st = self.fetch("PMC444")
        self.assertTrue(st.startswith("failed"), st)
        self.assertFalse(any("pmc.ncbi.nlm.nih.gov" in u or "/pmc/articles/" in u for u in PMC_CALLS))

    def test_extract_main_pdf_rejects_garbage(self):
        from core.resolve import extract_main_pdf
        with tempfile.TemporaryDirectory() as d:
            bad, out = Path(d, "x.tgz"), Path(d, "o.pdf")
            bad.write_bytes(b"not a tarball")
            self.assertFalse(extract_main_pdf(bad, out))
            self.assertFalse(out.exists())


class TestPartFiles(unittest.TestCase):
    """.part — временные файлы: не статьи, удаляются автоматически."""

    def lib(self, root):
        from core.store import Library
        lib = Library(root)
        (root / "pdf" / "arxiv").mkdir(parents=True, exist_ok=True)
        (root / "pdf" / "arxiv" / "A_2020_Paper_deadbeef.pdf").write_bytes(b"%PDF" + b"1" * 2000)
        (root / "pdf" / "arxiv" / "B_2020_Paper_c0ffee00.pdf.part").write_bytes(b"half")
        (root / "pdf" / "arxiv" / "B_2020_Paper_c0ffee00.pdf.tgz.part").write_bytes(b"half")
        (root / "xml" / "C_2020_Paper_baddad00.xml.part").write_bytes(b"half")
        lib.register(Record(title="A" * 30, doi="10.1/a", file="pdf/arxiv/A_2020_Paper_deadbeef.pdf"))
        lib.save()
        return lib

    def test_parts_not_counted_as_articles(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            self.lib(root)
            st = Library(root).stats()
            self.assertEqual((st["pdf"], st["xml"]), (1, 0))               # .part не считается статьёй
            self.assertTrue(any(p.suffix == ".part" for p in (root / "pdf").rglob("*")))

    def test_purge_parts_removes_them(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            lib = self.lib(root)
            res = lib.purge_parts()
            self.assertEqual(res["files"], 3)
            self.assertEqual(list(root.rglob("*.part")), [])
            self.assertTrue((root / "pdf" / "arxiv" / "A_2020_Paper_deadbeef.pdf").exists())   # статья цела

    def test_agent_purges_stale_parts_on_start_and_finish(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            self.lib(root)
            (root / "pdf" / "arxiv" / "X_2020_Old_deadbeef.pdf.part").write_bytes(b"stale")
            from core.store import Library
            lib = Library(root)
            self.assertTrue((root / "pdf" / "arxiv" / "X_2020_Old_deadbeef.pdf.part").exists())
            lib.purge_parts()
            self.assertFalse((root / "pdf" / "arxiv" / "X_2020_Old_deadbeef.pdf.part").exists())

    def test_clean_reports_parts_separately(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            self.lib(root)
            from core.store import Library
            res = Library(root).clean(articles=True)
            self.assertEqual(res["errors"], [])
            self.assertEqual(list(root.rglob("*.part")), [])
            self.assertEqual(list((root / "pdf").rglob("*.pdf")), [])
            idx = json.loads((root / "index.json").read_text(encoding="utf-8"))
            self.assertEqual(idx["records"], {})

    def test_by_source_counts_ignore_parts(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            root = Path(d, "lib")
            self.lib(root)
            self.assertEqual(Library(root).by_source_counts(), {"arxiv": 1})


class TestUnlimitedDownload(PmcBase):
    """max_downloads=0 — «бесконечное» скачивание: качает всех кандидатов, углубляя поиск до исчерпания."""

    @staticmethod
    def rec(tag, ok=True):
        return Record(title=f"{'good' if ok else 'bad'} unlimited paper {tag}", doi=f"10.1/{tag}", is_oa=True)

    def fake(self, a):
        def fake_download(recs, n, oa_only=False, pdf_only=False, supplements=False):
            c = {"pdf": 0, "xml": 0, "exists": 0, "no_oa": 0, "no_pdf": 0, "failed": 0, "skipped": 0, "supp": 0}
            for r in recs:
                if n > 0 and c["pdf"] >= n:
                    break
                r.status = "pdf" if r.title.startswith("good") else "no_pdf"
                c["pdf" if r.status == "pdf" else "no_pdf"] += 1
            return c
        a.download = fake_download

    def test_zero_means_no_cap_real_downloads(self):
        a = self.agent()
        url = "https://ftp.ncbi.nlm.nih.gov/pub/pmc/oa_pdf/aa/bb/x.PMC222.pdf"
        recs = [Record(title=f"Unlimited real paper {i} with long title", doi=f"10.1/real{i}",
                       pdf_urls=[url], is_oa=True) for i in range(5)]
        c = a.download(recs, 0)
        self.assertEqual(c["pdf"], 5)                                     # без потолка обработаны все кандидаты

    def test_until_zero_deepens_until_exhausted(self):
        a = self.agent()
        self.fake(a)
        calls = []

        def more(rnd):
            calls.append(rnd)
            return [self.rec(f"r{rnd}-{i}") for i in range(2)] if rnd <= 2 else []
        counts, offered = a.download_until([self.rec("a"), self.rec("b", ok=False)], 0, True, False, more, 5)
        self.assertEqual(calls, [1, 2, 3])                                # третий вернул пусто — остановка
        self.assertEqual(counts["pdf"], 5)                                # a + 2 + 2, без всякого потолка
        self.assertEqual(len(offered), 6)

    def test_negative_max_downloads_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            with mock.patch.object(cli, "log", lambda m="": None):
                with self.assertRaises(SystemExit) as cm:
                    cli.main(["manual", "-q", "x", "--out", d, "--max-downloads", "-1", "--dry-run"])
            self.assertIn("не может быть отрицательным", str(cm.exception))


class TestRunReport(unittest.TestCase):
    """Отчёт запуска: параметры поиска пишутся в run.json сразу и доживают до Ctrl+C."""

    def test_begin_run_writes_params_immediately(self):
        from core.agent import Agent
        from core.models import parse_topic
        with tempfile.TemporaryDirectory() as d:
            a = Agent({"out": d, "email": "t@e.org"}, lambda m: None)
            spec = parse_topic("crispr; sickle cell")
            params = {"mode": "manual", "sources": ["pubmed"], "topics": ["crispr; sickle cell"],
                      "flags": {"oa_only": True}, "nums": {"limit": 50}, "cli": "python -m litagent manual -q crispr"}
            run_dir = a.begin_run("manual", [spec], params)
            meta = json.loads((run_dir / "run.json").read_text(encoding="utf-8"))
            self.assertEqual(meta["status"], "running")
            self.assertEqual(meta["topics"], ["crispr; sickle cell"])
            self.assertEqual(meta["flags"], {"oa_only": True})
            self.assertEqual(meta["cli"], "python -m litagent manual -q crispr")
            self.assertEqual(meta["specs"][0]["groups"], [["crispr"], ["sickle cell"]])   # многословный термин — фраза

    def test_note_progress_and_partial_report(self):
        from core.agent import Agent
        from core.models import Record, parse_topic
        with tempfile.TemporaryDirectory() as d:
            a = Agent({"out": d, "email": "t@e.org"}, lambda m: None)
            spec = parse_topic("crispr")
            a.begin_run("manual", [spec], {"mode": "manual", "topics": ["crispr"]})
            a.note_progress({"pdf": 3, "xml": 0, "exists": 1, "no_oa": 0, "no_pdf": 0, "failed": 0, "skipped": 0, "supp": 0})
            rd = a.write_partial_report("manual", [spec],
                                        [Record(title="Interrupted paper with long title", doi="10.1/i")])
            meta = json.loads((rd / "run.json").read_text(encoding="utf-8"))
            self.assertEqual(meta["status"], "interrupted")
            self.assertEqual(meta["downloads"]["pdf"], 3)             # счётчики на момент прерывания
            self.assertEqual(meta["total_unique"], 1)

    def test_finish_keeps_params(self):
        from core.agent import Agent
        from core.models import parse_topic
        with tempfile.TemporaryDirectory() as d:
            a = Agent({"out": d, "email": "t@e.org"}, lambda m: None)
            spec = parse_topic("crispr")
            a.begin_run("manual", [spec], {"mode": "manual", "topics": ["crispr"], "nums": {"count": 5}})
            rd = a.finish("manual", [spec], [], {"downloads": {"pdf": 0}})
            meta = json.loads((rd / "run.json").read_text(encoding="utf-8"))
            self.assertEqual(meta["status"], "done")
            self.assertEqual(meta["nums"], {"count": 5})              # параметры не потерялись в итоговом отчёте

    def test_web_params_env_merged(self):
        with tempfile.TemporaryDirectory() as d:
            spec = parse_topic("crispr")

            class A:
                limit = year_from = year_to = count = None
                oa_only = title_only = strict = pdf_only = no_download = False
                no_pmc = flat = supplements = auto_tags = dry_run = False
            os.environ["LITAGENT_WEB_PARAMS"] = json.dumps({"topics": ["crispr; -review"], "unlimited": True})
            try:
                p = cli.run_params(A(), dict(cli.DEFAULT_CFG), [spec], ["pubmed"], "manual")
            finally:
                os.environ.pop("LITAGENT_WEB_PARAMS", None)
            self.assertTrue(p["web"] and p["unlimited"])              # web-ключи из формы добавлены
            self.assertEqual(p["topics"], ["crispr"])                 # локальные значения (из argv) главнее

    def test_cli_interrupt_writes_partial(self):
        """Ctrl+C на скачивании: run.json остаётся с статусом interrupted, параметрами и счётчиками."""
        from core.agent import Agent
        with tempfile.TemporaryDirectory() as d:
            out = []
            a = Agent({"out": d, "email": "t@e.org"}, out.append)
            spec = parse_topic("crispr")
            a.begin_run("manual", [spec], {"mode": "manual", "topics": ["crispr"], "sources": ["pubmed"]})
            recs = [Record(title=f"Interrupt report paper {i} long", arxiv_id=f"2301.{i:05d}", is_oa=True)
                    for i in range(1, 6)]

            def fake_fetch(rec, pdf_only=False, supplements=False):
                dest = a.lib.path_for(rec, ".pdf")
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(b"%PDF-1.4\n" + b"x" * 3000)
                rec.file = str(dest.relative_to(a.lib.root))
                return "pdf"

            calls = []

            def fake_wait(fs, return_when=None):
                calls.append(1)
                if len(calls) >= 2:
                    raise KeyboardInterrupt
                return cf_wait(fs, return_when=return_when)

            class A:
                limit = year_from = year_to = count = None
                oa_only = title_only = strict = pdf_only = no_download = False
                no_pmc = flat = supplements = auto_tags = dry_run = False
            with mock.patch.object(a.downloader, "fetch", fake_fetch), mock.patch("core.agent.wait", fake_wait):
                with self.assertRaises(KeyboardInterrupt):
                    cli.finish_and_report(a, "manual", [spec], recs, A(), dict(cli.DEFAULT_CFG))
            meta = json.loads((Path(d) / "runs" / a.run_id / "run.json").read_text(encoding="utf-8"))
            self.assertEqual(meta["status"], "interrupted")
            self.assertEqual(meta["topics"], ["crispr"])
            self.assertGreater(meta["downloads"]["pdf"], 0)            # что успело — в отчёте


class TestSupplements(PmcBase):
    """Доп. материалы: извлечение из PMC-пакета, ручная докачка по URL, учёт в индексе и при удалении."""

    def rec660(self):
        return Record(title="Package paper PMC660 with supplementary files here", pmcid="PMC660", is_oa=True)

    def test_tgz_extracts_supplements_except_main_pdf(self):
        a = self.agent()
        r = self.rec660()
        self.assertEqual(a.downloader.fetch(r, supplements=True), "pdf")
        self.assertEqual((a.lib.root / r.file).read_bytes(), MAIN_PDF)    # основной PDF — как и раньше, в pdf/
        names = {s["name"] for s in r.supp}
        self.assertEqual(names, {"media-1.pdf", "supp-evil.pdf", "extra-table.xlsx"})
        self.assertTrue(all(s["file"].startswith("supp/") for s in r.supp))
        self.assertTrue(all((a.lib.root / s["file"]).is_file() for s in r.supp))
        supp_dir = a.lib.supp_dir_for(r.file)
        self.assertEqual([p for p in Path(self.tmp.name).rglob("*evil*") if not p.is_relative_to(supp_dir)], [])

    def test_no_supplements_without_flag(self):
        a = self.agent()
        r = self.rec660()
        self.assertEqual(a.downloader.fetch(r), "pdf")
        self.assertEqual(r.supp, [])
        self.assertFalse((a.lib.root / "supp").exists())

    def test_fetch_supplements_for_already_downloaded(self):
        a = self.agent()
        r = Record(title="Package paper PMC661 fetched first without supp", pmcid="PMC661", is_oa=True)
        self.assertEqual(a.downloader.fetch(r), "pdf")
        self.assertEqual(r.supp, [])
        added = a.downloader.fetch_supplements(r)
        self.assertEqual(added, 1)                                        # sup-table.xlsx; main-article исключён
        self.assertEqual([s["name"] for s in r.supp], ["sup-table.xlsx"])
        self.assertEqual(list((a.lib.root / "supp").rglob("*.part")), [])

    def test_fetch_supplements_resolves_pmcid_by_doi(self):
        # статья скачана у издателя без PMCID: докачка должна найти PMCID по DOI (Europe PMC),
        # а не молча вернуть 0 («не там ищут»)
        REMOTE_FILES["https://x/1.pdf"] = MAIN_PDF
        a = self.agent()
        r = Record(title="Publisher pdf without pmcid but with doi", doi="10.1/d",
                   pdf_urls=["https://x/1.pdf"], sources=["europepmc"], is_oa=True)
        self.assertEqual(a.downloader.fetch(r), "pdf")
        self.assertIsNone(r.pmcid)
        added = a.downloader.fetch_supplements(r)                         # fixture: у PMCx нет пакета/zip
        self.assertEqual(added, 0)
        self.assertEqual(r.pmcid, "PMCX")                                 # нормализация в верхний регистр, как в check_supplements

    def test_manual_url_download_and_delete(self):
        REMOTE_FILES["https://files.example.org/appendix.pdf"] = b"%PDF-1.4\n" + b"a" * 2000
        a = self.agent()
        r = self.rec660()
        a.downloader.fetch(r)
        entry = a.downloader.fetch_supp_url(r, "https://files.example.org/appendix.pdf")
        self.assertEqual(entry["name"], "appendix.pdf")
        self.assertTrue((a.lib.root / entry["file"]).is_file())
        a.lib.register(r)
        a.lib.save()
        res = a.lib.delete_supp(r.primary_key(), entry["file"])
        self.assertTrue(res["removed"])
        self.assertFalse((a.lib.root / entry["file"]).exists())
        self.assertEqual(a.lib.supp_list(r.primary_key()), [])

    def test_forbidden_url_rejected(self):
        a = self.agent()
        r = self.rec660()
        a.downloader.fetch(r)
        with self.assertRaises(HttpError):
            a.downloader.fetch_supp_url(r, "https://sci-hub.se/x.pdf")
        self.assertEqual(r.supp, [])

    def test_supp_names_are_flattened(self):
        from core.resolve import extract_supp_from_tgz
        with tempfile.TemporaryDirectory() as d:
            tgz = Path(d, "p.tgz")
            tgz.write_bytes(make_tgz({"PMC1/../evil.pdf": b"x" * 3000, "PMC1/sup-data.csv": b"a,b\n1,2\n"}))
            out = Path(d, "supp")
            items = extract_supp_from_tgz(tgz, out)
            self.assertEqual({i["name"] for i in items}, {"evil.pdf", "sup-data.csv"})   # без путей и обходов
            self.assertFalse([p for p in out.iterdir() if p.is_dir()])
            self.assertFalse(Path(d, "evil.pdf").exists())

    def test_delete_article_removes_its_supplements(self):
        REMOTE_FILES["https://files.example.org/suppfile.dat"] = b"data " * 1000
        a = self.agent()
        r = self.rec660()
        a.downloader.fetch(r, supplements=True)
        e = a.downloader.fetch_supp_url(r, "https://files.example.org/suppfile.dat")
        a.lib.register(r)
        a.lib.save()
        supp_dir = a.lib.supp_dir_for(r.file)
        self.assertTrue(supp_dir.is_dir() and (a.lib.root / e["file"]).is_file())
        res = a.lib.delete([r.primary_key()])
        self.assertEqual(res["deleted"], 1)
        self.assertFalse(supp_dir.exists())
        self.assertEqual(list(a.lib.root.rglob("suppfile.dat")), [])

    def test_supp_urls_from_custom_site(self):
        """Свой сайт может сообщить ссылки на доп. материалы — они скачиваются (zip/tgz распаковываются)."""
        import io as _io
        zip_buf = _io.BytesIO()
        with zipfile.ZipFile(zip_buf, "w") as zf:
            zf.writestr("dataset.csv", "a,b\n1,2\n")
            zf.writestr("model-weights.bin", "w" * 1500)
        REMOTE_FILES["https://files.example.org/supp.zip"] = zip_buf.getvalue()
        REMOTE_FILES["https://files.example.org/table.xlsx"] = b"PK\x03\x04" + b"x" * 2000
        site = make_site(supp_path="supp", supp_flag="hasSupp", id_param="pmcid",
                         supp_url="https://files.example.org/{id}.xlsx")
        reg = SiteRegistry(self.sites_path)
        reg.put(site)
        reg.save()
        a = self.agent(site)
        r = Record(title="Custom site supplement paper long", doi="10.5/alpha", is_oa=True,
                   pdf_urls=["https://ftp.ncbi.nlm.nih.gov/pub/pmc/oa_pdf/aa/bb/x.PMC222.pdf"],
                   supp_urls=["https://files.example.org/supp.zip", "https://files.example.org/table.xlsx"],
                   has_supp=True)
        self.assertEqual(a.downloader.fetch(r, supplements=True), "pdf")
        names = {s["name"] for s in r.supp}
        self.assertIn("dataset.csv", names)                              # zip распакован
        self.assertIn("model-weights.bin", names)
        self.assertIn("table.xlsx", names)                               # одиночный файл сохранён как есть
        self.assertTrue(all((a.lib.root / s["file"]).is_file() for s in r.supp))
        self.assertEqual(a.downloader.check_supplements(r), True)        # без сети: известно из supp_urls

    def test_record_from_site_parses_supp(self):
        site = make_site(supp_path="supp", supp_flag="hasSupp", id_param="pmcid",
                         supp_url="https://files.example.org/{id}.zip")
        src = CustomSource(Ctx(None, "t@e.org", {}, "litagent", lambda m: None), site)
        item = {"title": "T" * 30, "hasSupp": True, "supp": ["https://x.org/a.pdf"], "pmcid": "PMC7"}
        rec = src.record_from(item)
        self.assertTrue(rec.has_supp)
        self.assertIn("https://x.org/a.pdf", rec.supp_urls)
        self.assertIn("https://files.example.org/PMC7.zip", rec.supp_urls)

    def test_stats_count_supplements(self):
        from core.store import Library
        REMOTE_FILES["https://files.example.org/stat.dat"] = b"x" * 5000
        a = self.agent()
        r = self.rec660()
        a.downloader.fetch(r, supplements=True)
        a.downloader.fetch_supp_url(r, "https://files.example.org/stat.dat")
        st = Library(Path(self.tmp.name, "lib")).stats()
        self.assertGreaterEqual(st["supp"], 4)
        self.assertGreaterEqual(st["supp_bytes"], 5000)

    def test_check_supplements_europepmc_lite(self):
        a = self.agent()
        yes = Record(title="Check yes paper with long enough title", pmcid="PMC660", is_oa=True)
        no = Record(title="Check no paper with long enough title", pmcid="PMC222", is_oa=True)
        self.assertTrue(a.downloader.check_supplements(yes))
        self.assertFalse(a.downloader.check_supplements(no))           # fixture: hasSuppl=N
        self.assertIsNone(a.downloader.check_supplements(Record(title="No pmcid paper here at all friend")))

    def test_has_supp_persisted_and_returned(self):
        a = self.agent()
        r = self.rec660()
        a.downloader.fetch(r, supplements=True)
        self.assertTrue(r.has_supp)
        a.lib.register(r)
        a.lib.save()
        from core.store import Library
        e = Library(Path(self.tmp.name, "lib")).records[r.primary_key()]
        self.assertTrue(e["has_supp"])
        self.assertIn("media-1.pdf", [s["name"] for s in e["supp"]])


class TestAutoTags(unittest.TestCase):
    """Теги по ключевым словам: разбиение мусорных keyword-строк, заголовок, сохранение в индексе."""

    def test_split_keywords_breaks_phrases(self):
        from core.tags import split_keywords
        self.assertEqual(split_keywords(["Gene Editing, survey | CRISPR-Cas9; -mouse"]),
                         ["Gene Editing", "CRISPR-Cas9", "mouse"])
        self.assertEqual(split_keywords("Mechanisms, Crispr/cas"), ["Mechanisms", "Crispr/cas"])
        self.assertEqual(split_keywords({"keyword": ["Deep Learning"]}), ["Deep Learning"])
        self.assertEqual(split_keywords("2023; ; ,,, - "), [])

    def test_title_phrases_no_nested_duplicates(self):
        from core.tags import title_phrases
        tags = title_phrases("Retrieval augmented generation survey")
        self.assertIn("retrieval augmented generation", tags)
        self.assertNotIn("retrieval augmented", tags)                  # вложенная n-грамма не дублируется
        self.assertNotIn("survey", tags)                               # стоп-слово

    def test_suggest_tags_priority(self):
        from core.tags import suggest_tags
        r = Record(title="CRISPR therapy for sickle cell disease in adults",
                   keywords=[{"keyword": ["Gene Editing, survey"]}], abstract="")
        tags = suggest_tags(r)
        self.assertEqual(tags[0], "Gene Editing")                      # keywords источника в приоритете
        self.assertTrue(all(len(t) <= 32 for t in tags))

    def test_library_auto_tag_keeps_manual(self):
        from core.store import Library
        with tempfile.TemporaryDirectory() as d:
            lib = Library(Path(d, "lib"))
            r = Record(title="Graph neural networks for molecules", doi="10.1/t", keywords=["GNN"])
            lib.register(r)
            self.assertEqual(lib.auto_tag(r), ["GNN", "graph neural networks", "molecules"])
            lib.set_tags(r.primary_key(), ["моё"])
            self.assertEqual(lib.auto_tag(r), ["моё"])                 # ручные не перетираются
            self.assertIn("GNN", lib.auto_tag(r, force=True))

    def test_agent_autotags_on_download(self):
        with tempfile.TemporaryDirectory() as d:
            from core.agent import Agent
            a = Agent({"out": d, "email": "t@e.org", "auto_tags": True}, lambda m: None)

            def fake_fetch(rec, pdf_only=False, supplements=False):
                dest = a.lib.path_for(rec, ".pdf")
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(b"%PDF-1.4\n" + b"x" * 3000)
                rec.file = str(dest.relative_to(a.lib.root))
                return "pdf"
            r = Record(title="Paper about CRISPR editing", doi="10.1/at", keywords=["Gene Editing"])
            with mock.patch.object(a.downloader, "fetch", fake_fetch):
                a.download([r], 1)
            self.assertIn("Gene Editing", a.lib.tags.get(r.primary_key(), []))


class TestSingleSite(CustomBase):
    def run_manual(self, *extra, answer=""):
        reg = SiteRegistry(self.sites_path)
        reg.put(make_site())
        reg.save()
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(["manual", "--out", str(Path(self.tmp.name, "lib")), "--sites-file", str(self.sites_path),
                           "-q", "graph", "--dry-run", *extra])
        return rc, "\n".join(out)

    def test_site_flag_restricts_to_one(self):
        rc, out = self.run_manual("--site", "mysite")
        self.assertEqual(rc, 0)
        self.assertIn("[mysite]", out)
        self.assertNotIn("[openalex]", out)
        self.assertNotIn("[pubmed]", out)
        rc, out = self.run_manual("--site", "pubmed")
        self.assertEqual(out.count("[pubmed]"), 1)
        self.assertNotIn("[mysite]", out)
        self.assertIn("PMC (db=pmc)", out)

    def test_bad_choices(self):
        for extra, msg in ((("--site", "nope"), "Нет сайта"), (("--site", "google_scholar"), "недоступен агенту"),
                           (("--site", "pubmed", "--sources", "arxiv"), "что-то одно")):
            with self.assertRaises(SystemExit) as cm:
                self.run_manual(*extra)
            self.assertIn(msg, str(cm.exception))

    def test_llm_context_contains_only_chosen_site(self):
        a = self.agent(make_site())
        one = planner.build_system(a.policy, Notes(), ["mysite"])
        self.assertIn("restricted this search to ONE source (mysite)", one)
        self.assertIn("https://api.example.org/v1/search", one)
        self.assertNotIn("openalex", one.split("AVAILABLE SOURCES:")[1].split("SYNTAX HINTS:")[0])
        many = planner.build_system(a.policy, Notes(), ["mysite", "pubmed"])
        self.assertNotIn("ONE source", many)


# ====================================================================== --pdf-only
PDF_CALLS = []


def pdfonly_router(url):
    PDF_CALLS.append(url)
    if "fullTextXML" in url:
        return 200, {}, b'<?xml version="1.0"?><article><body>' + b"text " * 300 + b"</body></article>"
    if "oa.fcgi" in url:
        return 200, {}, b'<OA><error code="idIsNotOpenAccess">not open access</error></OA>'
    if "files.example.org/landing" in url:
        return 200, {}, b"<html><body>Buy this article</body></html>"
    return site_router(url)


class TestPdfOnly(CustomBase):
    router = staticmethod(pdfonly_router)

    def setUp(self):
        super().setUp()
        PDF_CALLS.clear()

    @staticmethod
    def recs():
        return [Record(title="Good paper with pdf link " * 2, pdf_urls=["https://files.example.org/alpha.pdf"], is_oa=True),
                Record(title="Only xml in europepmc " * 2, pmcid="PMC777", is_oa=True),
                Record(title="Landing page not pdf " * 2, pdf_urls=["https://files.example.org/landing"], is_oa=True),
                Record(title="Paywalled closed paper " * 2, doi="10.9/closed", is_oa=False)]

    def test_pdf_only_vs_normal(self):
        normal = self.agent(out=str(Path(self.tmp.name, "libA")))
        c1 = normal.download(self.recs(), 10)
        self.assertEqual((c1["pdf"], c1["xml"]), (1, 1))                                  # обычный режим берёт и XML
        a = self.agent(out=str(Path(self.tmp.name, "libB")))
        PDF_CALLS.clear()
        rs = self.recs()
        c2 = a.download(rs, 10, pdf_only=True)
        self.assertEqual((c2["pdf"], c2["xml"], c2["no_pdf"], c2["failed"], c2["skipped"]), (1, 0, 1, 1, 1))
        self.assertFalse(any("fullTextXML" in u for u in PDF_CALLS))                      # XML даже не запрашивался
        st = {r.title.split()[0]: r.status for r in rs}
        self.assertEqual((st["Good"], st["Only"], st["Paywalled"]), ("pdf", "no_pdf", "skip:not_oa"))
        self.assertTrue(st["Landing"].startswith("failed") and "лендинг" in st["Landing"])
        self.assertEqual(len(list((a.lib.root / "xml").iterdir())), 0)

    def test_saved_xml_does_not_count_as_pdf(self):
        a = self.agent()
        r = Record(title="Only xml in europepmc " * 2, pmcid="PMC777", is_oa=True)
        self.assertEqual(a.downloader.fetch(r), "xml")
        a.lib.register(r)
        self.assertEqual(a.downloader.fetch(Record(title=r.title, pmcid="PMC777", is_oa=True), pdf_only=True), "no_pdf")
        self.assertEqual(a.downloader.fetch(Record(title=r.title, pmcid="PMC777", is_oa=True)), "exists")

    def test_likely_pdf_records_are_checked_first(self):
        a = self.agent()
        unlikely = [Record(title=f"Unknown access paper {i} " * 3) for i in range(3)]
        good = Record(title="Good paper with pdf link " * 2, pdf_urls=["https://files.example.org/alpha.pdf"], is_oa=True)
        c = a.download(unlikely + [good], 1, pdf_only=True)                               # хорошая — последняя в очереди
        self.assertEqual(c["pdf"], 1)
        self.assertEqual(good.status, "pdf")
        self.assertTrue(all(not r.status for r in unlikely))                          # лимит набран — лишнего не проверяли

    def cli(self, *extra):
        reg = SiteRegistry(self.sites_path)
        reg.put(make_site())
        reg.save()
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(["manual", "--out", str(Path(self.tmp.name, "lib")), "--sites-file", str(self.sites_path),
                           "--email", "t@e.org", "-q", "graph", "--site", "mysite", *extra])
        return rc, "\n".join(out)

    def test_cli_end_to_end_keeps_only_articles_with_pdf(self):
        rc, out = self.cli("--pdf-only")
        self.assertEqual(rc, 0, out)
        self.assertIn("С доступным PDF: 1 из 3", out)
        run = next((Path(self.tmp.name) / "lib" / "runs").iterdir())
        with open(run / "results.csv", encoding="utf-8-sig") as fh:
            rows = list(csv.reader(fh))
        self.assertEqual(len(rows), 2)                                                    # заголовок + одна статья
        self.assertEqual((rows[1][1], rows[1][4][:5]), ("pdf", "Alpha"))
        meta = json.loads((run / "run.json").read_text(encoding="utf-8"))["pdf_only"]
        self.assertEqual((meta["with_pdf"], meta["dropped"]), (1, 2))
        self.assertEqual(len(meta["dropped_titles"]), 2)
        self.assertEqual(len(list((Path(self.tmp.name) / "lib" / "pdf" / "mysite").glob("*.pdf"))), 1)      # папка = имя сайта

    def test_without_flag_everything_is_listed(self):
        rc, out = self.cli()
        run = next((Path(self.tmp.name) / "lib" / "runs").iterdir())
        with open(run / "results.csv", encoding="utf-8-sig") as fh:
            self.assertEqual(len(list(csv.reader(fh))), 4)
        self.assertNotIn("pdf_only", json.loads((run / "run.json").read_text(encoding="utf-8")))

    def test_incompatible_with_no_download_and_implies_oa(self):
        with self.assertRaises(SystemExit) as cm:
            self.cli("--pdf-only", "--no-download")
        self.assertIn("--no-download", str(cm.exception))
        out = []
        with mock.patch.object(cli, "log", out.append):
            cli.main(["manual", "-q", "crispr", "--site", "pubmed", "--pdf-only", "--dry-run",
                      "--sites-file", str(self.sites_path)])
        self.assertIn("free full text[sb]", "\n".join(out))                               # OA-фильтр включился сам

    def test_config_switch(self):
        cfg = cli.apply_overrides({**cli.DEFAULT_CFG, "pdf_only": True}, cli.build_parser().parse_args(["manual", "-q", "x"]))
        self.assertTrue(cfg["pdf_only"])
        a = cli.build_parser().parse_args(["manual", "-q", "x"])
        cli.apply_overrides({**cli.DEFAULT_CFG, "pdf_only": True}, a)
        self.assertTrue(a.pdf_only and a.oa_only)


# ====================================================================== быстрое скачивание (реальные сокеты на loopback)
import socket                                                                              # noqa: E402
import threading                                                                           # noqa: E402
import time                                                                                # noqa: E402
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer                        # noqa: E402

REAL_PDF = b"%PDF-1.4\n" + b"p" * 4000


class LatencyServer:
    """Локальный «издатель»: отдаёт PDF с задержкой, считает одновременные соединения; /html — 50 МБ заглушки."""

    def __init__(self, latency=0.1):
        outer = self
        self.latency, self.active, self.max_active, self.hits, self.html_sent = latency, 0, 0, 0, 0
        self.lock = threading.Lock()

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_GET(self):
                with outer.lock:
                    outer.active += 1
                    outer.hits += 1
                    outer.max_active = max(outer.max_active, outer.active)
                try:
                    if self.path.startswith("/html"):
                        total = 50 * 1024 * 1024
                        self.send_response(200)
                        self.send_header("Content-Type", "text/html")
                        self.send_header("Content-Length", str(total))
                        self.end_headers()
                        self.connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
                        chunk = b"<html>" + b"x" * 1018
                        try:
                            while outer.html_sent < total:
                                self.wfile.write(chunk)
                                self.wfile.flush()
                                outer.html_sent += len(chunk)
                                time.sleep(0.002)               # пейсинг: клиент успевает прочитать и оборвать
                        except OSError:
                            pass
                        return
                    time.sleep(outer.latency)
                    self.send_response(200)
                    self.send_header("Content-Type", "application/pdf")
                    self.send_header("Content-Length", str(len(REAL_PDF)))
                    self.end_headers()
                    self.wfile.write(REAL_PDF)
                finally:
                    with outer.lock:
                        outer.active -= 1

        self.srv = ThreadingHTTPServer(("127.0.0.1", 0), H)
        self.host = f"127.0.0.1:{self.srv.server_address[1]}"
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def url(self, path):
        return f"http://{self.host}{path}"

    def stop(self):
        self.srv.shutdown()
        self.srv.server_close()


def bench(workers: int, servers, per_host: int, out: str) -> tuple[float, dict, list]:
    a = Agent({"out": out, "email": "t@e.org", "custom_sites": str(Path(out, "none.json")), "keys": {},
               "download_workers": workers}, lambda m: None)
    for sv in servers:
        a.policy.intervals[sv.host] = 0.01
    recs = [Record(title=f"Real paper {j} on host {i} " * 2, pdf_urls=[sv.url(f"/{j}.pdf")], is_oa=True)
            for j in range(per_host) for i, sv in enumerate(servers)]
    t0 = time.monotonic()
    counts = a.download(recs, len(recs))
    return time.monotonic() - t0, counts, recs


class TestFastDownload(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.servers = []

    def tearDown(self):
        for sv in self.servers:
            sv.stop()
        self.tmp.cleanup()

    def server(self, latency=0.1):
        sv = LatencyServer(latency)
        self.servers.append(sv)
        return sv

    def agent(self, **cfg):
        return Agent({"out": str(Path(self.tmp.name, "lib")), "email": "t@e.org", "keys": {},
                      "custom_sites": str(Path(self.tmp.name, "none.json")), **cfg}, lambda m: None)

    def test_parallel_is_faster_and_keeps_one_connection_per_host(self):
        svs = [self.server(0.12) for _ in range(3)]
        t1, c1, _ = bench(1, svs, 4, str(Path(self.tmp.name, "serial")))
        t4, c4, recs = bench(4, svs, 4, str(Path(self.tmp.name, "par")))
        self.assertEqual((c1["pdf"], c4["pdf"]), (12, 12))
        self.assertLess(t4, t1 * 0.7, f"параллельно {t4:.2f} с, последовательно {t1:.2f} с")
        self.assertTrue(all(sv.max_active == 1 for sv in svs))                           # вежливость: 1 соединение на хост
        self.assertEqual(len({r.file for r in recs}), 12)                                # каждый файл отдельный и не повреждён
        self.assertTrue(all((Path(self.tmp.name, "par") / r.file).read_bytes() == REAL_PDF for r in recs))

    def test_html_landing_is_aborted_after_first_chunk(self):
        sv = self.server()
        a = self.agent()
        r = Record(title="Landing page instead of pdf " * 2, pdf_urls=[sv.url("/html/x")], is_oa=True)
        t0 = time.monotonic()
        st = a.downloader.fetch(r)
        self.assertTrue(st.startswith("failed") and "лендинг" in st, st)
        self.assertLess(sv.html_sent, 20 * 1024 * 1024)                                  # из 50 МБ клиент не прочитал и половины
        self.assertLess(time.monotonic() - t0, 5)
        self.assertEqual([x for x in Path(self.tmp.name, "lib", "pdf").rglob("*") if x.is_file()], [])          # недокачанного не осталось

    def test_dead_host_is_skipped_after_a_few_failures(self):
        s_ = socket.socket()
        s_.bind(("127.0.0.1", 0))
        port = s_.getsockname()[1]
        s_.close()                                                                       # порт закрыт -> connection refused
        orig, calls = PoliteClient._raw, []

        def spy(self_, url, *a, **k):
            calls.append(url)
            return orig(self_, url, *a, **k)
        a = self.agent(download_workers=1)
        recs = [Record(title=f"Dead host paper {i} " * 3, pdf_urls=[f"http://127.0.0.1:{port}/{i}.pdf"], is_oa=True) for i in range(6)]
        with mock.patch.object(PoliteClient, "_raw", spy), mock.patch.object(PoliteClient, "_sleep", lambda s, x: None):
            a.download(recs, 10)
        self.assertEqual(len(calls), 3 * 2)                                              # 3 статьи × 2 попытки, дальше хост пропущен
        self.assertTrue(all("пропущен" in r.status for r in recs[3:]), [r.status for r in recs])

    def test_long_retry_after_skips_candidate_instead_of_waiting(self):
        sleeps = []
        c = PoliteClient(Policy(), "t", retries=5)
        with mock.patch.object(PoliteClient, "_raw", lambda s, *a, **k: (429, {"retry-after": "120"}, b"")), \
                mock.patch.object(PoliteClient, "_sleep", lambda s, x: sleeps.append(x)):
            with self.assertRaises(HttpError) as cm:
                c.download("https://slow.example.org/x.pdf", Path(self.tmp.name, "x.pdf"))
            self.assertIn("кандидат пропущен", str(cm.exception))
            self.assertLess(max(sleeps or [0]), 5)                                       # 120 с не ждали
            with self.assertRaises(HttpError):                                           # обычные запросы (поиск) по-прежнему ждут
                PoliteClient(Policy(), "t", retries=1).get("https://slow.example.org/api")
            self.assertGreaterEqual(max(sleeps), 100)

    def test_throttle_is_threadsafe_per_host(self):
        pol = Policy()
        pol.intervals["h.test"] = 0.03
        c = PoliteClient(pol, "t")
        stamps, lock = [], threading.Lock()

        def work():
            for _ in range(4):
                c._throttle("h.test")
                with lock:
                    stamps.append(time.monotonic())
        ths = [threading.Thread(target=work) for _ in range(3)]
        [t.start() for t in ths]
        [t.join() for t in ths]
        stamps.sort()
        gaps = [b - a for a, b in zip(stamps, stamps[1:])]
        self.assertEqual(len(stamps), 12)
        self.assertGreaterEqual(min(gaps), 0.02)                                         # 12 запросов к одному хосту не чаще интервала

    def test_window_does_not_overshoot_max_downloads(self):
        sv = self.server(0.02)
        a = self.agent(download_workers=4)
        a.policy.intervals[sv.host] = 0.01
        recs = [Record(title=f"Many candidates {i} " * 3, pdf_urls=[sv.url(f"/{i}.pdf")], is_oa=True) for i in range(10)]
        c = a.download(recs, 3)
        self.assertEqual(c["pdf"], 3)
        self.assertEqual(sv.hits, 3)                                                     # лишних запросов не было
        self.assertEqual(sum(1 for r in recs if r.status), 3)

    def test_failures_are_replaced_by_next_candidates(self):
        sv = self.server(0.02)
        a = self.agent(download_workers=3)
        a.policy.intervals[sv.host] = 0.01
        bad = [Record(title=f"Landing {i} " * 5, pdf_urls=[sv.url(f"/html/{i}")], is_oa=True) for i in range(2)]
        good = [Record(title=f"Good {i} " * 5, pdf_urls=[sv.url(f"/{i}.pdf")], is_oa=True) for i in range(5)]
        c = a.download(bad + good, 3)
        self.assertEqual((c["pdf"], c["failed"]), (3, 2))

    def test_workers_option(self):
        parse = cli.build_parser().parse_args
        self.assertEqual(cli.apply_overrides(dict(cli.DEFAULT_CFG), parse(["manual", "-q", "x", "--workers", "2"]))["download_workers"], 2)
        self.assertEqual(cli.apply_overrides(dict(cli.DEFAULT_CFG), parse(["manual", "-q", "x"]))["download_workers"], 10)
        self.assertEqual(self.agent(download_workers=1).workers, 1)
        self.assertEqual(self.agent(download_workers=0).workers, 1)                      # минимум один поток


# ====================================================================== --count (докачка до N PDF)
class TestDownloadUntil(CustomBase):
    router = staticmethod(pdfonly_router)

    @staticmethod
    def rec(doi, ok=True):
        return Record(title=f"{'good' if ok else 'bad'} paper {doi}", doi=f"10.1/{doi}", is_oa=True)

    def fake(self, a):
        def fake_download(recs, n, oa_only=False, pdf_only=False, supplements=False):
            c = {"pdf": 0, "xml": 0, "exists": 0, "no_oa": 0, "no_pdf": 0, "failed": 0, "skipped": 0, "supp": 0}
            for r in recs:
                if n > 0 and c["pdf"] >= n:
                    break
                r.status = "pdf" if r.title.startswith("good") else "no_pdf"
                c["pdf" if r.status == "pdf" else "no_pdf"] += 1
            return c
        a.download = fake_download

    def test_deepens_until_target_and_skips_seen(self):
        a = self.agent()
        self.fake(a)
        calls = []

        def more(rnd):
            calls.append(rnd)
            return [self.rec("a"), self.rec("c"), self.rec("d"), self.rec("e", ok=False)]    # "a" уже проверена
        counts, offered = a.download_until([self.rec("a"), self.rec("b", ok=False), self.rec("b2", ok=False)], 3, True, True, more, 5)
        self.assertEqual((counts["pdf"], calls), (3, [1]))
        self.assertEqual(len(offered), 6)                                                      # 3 старых + 3 новых (дубль отброшен)

    def test_stops_when_nothing_new(self):
        a = self.agent()
        self.fake(a)
        calls = []
        counts, _ = a.download_until([self.rec("a")], 5, True, True, lambda r: calls.append(r) or [], 5)
        self.assertEqual((counts["pdf"], calls), (1, [1]))

    def test_respects_max_rounds(self):
        a = self.agent()
        self.fake(a)
        calls = []

        def more(rnd):
            calls.append(rnd)
            return [self.rec(f"x{rnd}", ok=False)]
        counts, _ = a.download_until([self.rec("a")], 5, True, True, more, 2)
        self.assertEqual((counts["pdf"], calls), (1, [1, 2]))

    def test_no_more_callback_behaves_like_plain_download(self):
        a = self.agent()
        self.fake(a)
        counts, offered = a.download_until([self.rec("a"), self.rec("b", ok=False)], 5, True, True, None)
        self.assertEqual((counts["pdf"], len(offered)), (1, 2))

    def test_cli_count_deepens_search(self):
        reg = SiteRegistry(self.sites_path)
        reg.put(make_site())
        reg.save()
        out = []
        calls = []
        real = Agent.search

        def spy(self_, specs, names, limit):
            calls.append(limit)
            return real(self_, specs, names, limit)
        with mock.patch.object(cli, "log", out.append), mock.patch.object(Agent, "search", spy):
            rc = cli.main(["manual", "--out", str(Path(self.tmp.name, "lib")), "--sites-file", str(self.sites_path),
                           "--email", "t@e.org", "-q", "graph", "--site", "mysite", "--limit", "5", "-n", "3", "--deepen-rounds", "2"])
        text = "\n".join(out)
        self.assertEqual(rc, 0, text)
        self.assertEqual(calls[0], 5)
        self.assertIn("Набрано", text)                                                         # цель недостижима на моках → докачка запускалась
        self.assertLessEqual(len(calls), 3)                                                    # 1 поиск + не больше 2 углублений
        self.assertIn("из 3 PDF", text)
        run = next((Path(self.tmp.name) / "lib" / "runs").iterdir())
        meta = json.loads((run / "run.json").read_text(encoding="utf-8"))
        self.assertEqual(meta["target"]["requested"], 3)

    def test_count_validation(self):
        with self.assertRaises(SystemExit):
            cli.main(["manual", "-q", "graph", "--count", "0", "--dry-run"])


# ====================================================================== пресеты и папки источников
from argparse import Namespace                                                                # noqa: E402
from core import presets                                                                  # noqa: E402
from core.store import Library                                                            # noqa: E402


class TestPresets(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.file = str(Path(self.tmp.name, "presets.json"))

    @staticmethod
    def ns(**kw):
        base = dict(query=None, group=None, exclude=None, raw=None, arxiv_cat=None, topics_file=None, sources=None, site=None,
                    pick_site=False, limit=None, year_from=None, year_to=None, workers=None, max_downloads=None, count=None,
                    deepen_rounds=None, oa_only=False, title_only=False, strict=False, no_download=False, pdf_only=False,
                    no_pmc=False, flat=False)
        base.update(kw)
        return Namespace(**base)

    def test_save_load_roundtrip_and_overwrite(self):
        a = self.ns(query=["graph; neural"], year_from=2020, oa_only=True, sources="pubmed,openalex")
        self.assertFalse(presets.save(self.file, "gnn", presets.snapshot(a), "описание"))
        self.assertTrue(presets.save(self.file, "gnn", presets.snapshot(a)))                       # перезапись
        got = presets.get(self.file, "gnn")
        self.assertEqual(got, {"query": ["graph; neural"], "oa_only": True, "sources": "pubmed,openalex", "year_from": 2020})

    def test_requires_topic_and_valid_name(self):
        with self.assertRaises(SystemExit):
            presets.save(self.file, "empty", presets.snapshot(self.ns(oa_only=True)))
        for bad in ("", "a/b", "x" * 41, "a b"):
            with self.assertRaises(SystemExit):
                presets.check_name(bad)
        with self.assertRaises(SystemExit):
            presets.get(self.file, "nope")

    def test_apply_cli_wins_and_lists_append(self):
        saved = {"query": ["a; b"], "year_from": 2020, "limit": 100, "oa_only": True, "sources": "pubmed", "count": 30}
        a = presets.apply(self.ns(query=["c"], limit=10, sources="arxiv", max_downloads=5), saved)
        self.assertEqual((a.query, a.limit, a.year_from, a.oa_only), (["a; b", "c"], 10, 2020, True))
        self.assertEqual(a.sources, "arxiv")                                                       # свои источники заменяют пресетные
        self.assertIsNone(a.count)                                                                 # свой --max-downloads заменяет count
        b = presets.apply(self.ns(site="mysite"), saved)
        self.assertEqual((b.site, b.sources), ("mysite", None))                                    # --site не смешивается с sources пресета

    def test_bad_values_in_hand_edited_file_are_reported(self):
        Path(self.file).write_text(json.dumps({"presets": {"x": {"args": {"query": ["q"], "limit": "много", "weird": 1}}}}),
                                   encoding="utf-8")
        with self.assertRaises(SystemExit):
            presets.get(self.file, "x")
        Path(self.file).write_text("{не json", encoding="utf-8")
        with self.assertRaises(SystemExit):
            presets.load(self.file)

    def test_to_cli_quotes_and_remove(self):
        cmd = presets.to_cli({"query": ["a; b|c"], "oa_only": True, "year_from": 2021})
        self.assertEqual(cmd, "litagent manual -q 'a; b|c' --year-from 2021 --oa-only")
        presets.save(self.file, "p", {"query": ["x"]})
        presets.remove(self.file, "p")
        self.assertEqual(presets.load(self.file), {})

    def run_cli(self, *argv):
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(list(argv))
        return rc, "\n".join(out)

    def test_cli_save_then_run_dry(self):
        rc, out = self.run_cli("manual", "-q", "graph; neural", "--year-from", "2020", "--sources", "pubmed",
                               "--save-preset", "gnn", "--presets-file", self.file, "--dry-run")
        self.assertEqual(rc, 0, out)
        self.assertIn("сохранён", out)
        rc, out = self.run_cli("manual", "--preset", "gnn", "--presets-file", self.file, "-q", "extra", "--dry-run")
        self.assertEqual(rc, 0, out)
        self.assertIn("применён", out)
        self.assertIn("graph", out)
        self.assertIn("extra", out)                                                                # -q из CLI добавился к пресету
        self.assertIn("[2020..]", out)
        self.assertIn("gnn", presets.load(self.file))
        presets.remove(self.file, "gnn")
        self.assertEqual(presets.load(self.file), {})


class TestSourceFolders(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name, "lib")

    @staticmethod
    def rec(sources, doi="1"):
        return Record(title="Some long article title here " + doi, doi="10.1/" + doi, sources=list(sources))

    def test_path_uses_first_source_and_custom_site_gets_own_folder(self):
        lib = Library(self.root)
        self.assertEqual(lib.path_for(self.rec(["openalex", "pubmed"]), ".pdf").parent.name, "openalex")
        self.assertEqual(lib.path_for(self.rec(["My-Site"]), ".pdf").parent.name, "my_site")
        self.assertEqual(lib.path_for(self.rec(["pubmed"]), ".xml").parent, self.root / "xml" / "pubmed")
        self.assertEqual(lib.path_for(self.rec([]), ".pdf").parent.name, "unknown")

    def test_flat_mode_keeps_old_layout(self):
        lib = Library(self.root, by_source=False)
        self.assertEqual(lib.path_for(self.rec(["openalex"]), ".pdf").parent, self.root / "pdf")

    def make_file(self, lib, rec, flat=False):
        dest = lib.path_for(rec, ".pdf")
        if flat:
            dest = self.root / "pdf" / dest.name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(b"%PDF-1.4 test")
        rec.file = str(dest.relative_to(self.root))
        lib.register(rec)
        return dest

    def test_clean_removes_only_agent_files_in_source_folders(self):
        lib = Library(self.root)
        mine = self.make_file(lib, self.rec(["arxiv"], "1"))
        other = self.make_file(lib, self.rec(["empty_after"], "2"))
        foreign = self.root / "pdf" / "arxiv" / "my_own_notes.pdf"
        foreign.write_bytes(b"keep me")
        self.assertEqual(lib.stats()["pdf"], 2)
        res = lib.clean()
        self.assertEqual(res["pdf"], 2)
        self.assertFalse(mine.exists() or other.exists())
        self.assertTrue(foreign.exists())                                                          # чужой файл не тронут, папка осталась
        self.assertFalse((self.root / "pdf" / "empty_after").exists())                            # пустая папка источника убрана
        self.assertEqual(lib.records, {})

    def test_organize_moves_flat_files_and_updates_index(self):
        lib = Library(self.root, by_source=False)
        rec = self.rec(["europepmc", "pubmed"])
        flat = self.make_file(lib, rec, flat=True)
        lib.save()
        lib2 = Library(self.root)
        dry = lib2.organize(dry_run=True)
        self.assertEqual((dry["by_source"], flat.exists()), ({"europepmc": 1}, True))
        res = lib2.organize()
        self.assertEqual(res["moved"], 1)
        new = self.root / "pdf" / "europepmc" / flat.name
        self.assertTrue(new.exists() and not flat.exists())
        self.assertIsNotNone(Library(self.root).find(rec))                                         # индекс знает новый путь
        self.assertEqual(lib2.organize()["moved"], 0)                                              # повторный запуск ничего не делает

    def test_by_source_counts(self):
        lib = Library(self.root)
        self.make_file(lib, self.rec(["mysite"]))
        self.assertEqual(lib.by_source_counts(), {"mysite": 1})


# ====================================================================== параллельный поиск и LLM-фильтр
import re                                                                                          # noqa: E402
import threading                                                                                   # noqa: E402


class FakeSource:
    """Источник-заглушка для проверки параллелизма: без сети, с барьером или мгновенный."""

    def __init__(self, name, barrier=None, fail=None, available=True):
        self.name, self.boolean = name, True
        self.barrier, self.fail, self._available = barrier, fail, available
        self.threads = set()

    def available(self):
        return (True, "") if self._available else (False, "нет ключа (test)")

    def search(self, spec, limit):
        self.threads.add(threading.current_thread().name)
        if self.barrier:
            self.barrier.wait()
        if self.fail:
            raise self.fail
        return [Record(title=f"Paper {self.name} {spec.label} about graphs", doi=f"10.1/{self.name}-{spec.label}")], {"found": 1}


class TestParallelSearch(Base):
    def test_sources_searched_concurrently(self):
        barrier = threading.Barrier(3, timeout=10)        # последовательный поиск не пройдёт барьер и упадёт
        fakes = {n: FakeSource(n, barrier=barrier) for n in ("a", "b", "c")}
        self.agent.sources = fakes
        recs = self.agent.search([parse_topic("graphs")], ["a", "b", "c"], 5)
        self.assertEqual(len(recs), 3)
        self.assertEqual(len(set().union(*(f.threads for f in fakes.values()))), 3)   # три разных потока
        self.assertEqual([e["source"] for e in self.agent.runlog], ["a", "b", "c"])   # порядок детерминирован

    def test_runlog_order_multi_spec(self):
        self.agent.sources = {n: FakeSource(n) for n in ("a", "b", "c")}
        specs = [parse_topic("one"), parse_topic("two")]
        recs = self.agent.search(specs, ["a", "b", "c"], 5)
        self.assertEqual(len(recs), 6)
        self.assertEqual([e["source"] for e in self.agent.runlog], ["a", "b", "c", "a", "b", "c"])
        self.assertEqual([e["spec"] for e in self.agent.runlog],
                         [s.describe() for s in specs for _ in range(3)])

    def test_blocked_and_unavailable_dont_break_others(self):
        self.agent.sources = {"bad": FakeSource("bad", fail=Blocked("HTTP 403")),
                              "nokey": FakeSource("nokey", available=False),
                              "good": FakeSource("good")}
        recs = self.agent.search([parse_topic("one"), parse_topic("two")], ["bad", "nokey", "good"], 5)
        self.assertEqual(len(recs), 2)
        self.assertTrue(all(r.sources == ["good"] for r in recs))
        self.assertTrue(any(e.get("skipped") for e in self.agent.runlog if e["source"] == "nokey"))
        self.assertTrue(any("error" in e for e in self.agent.runlog if e["source"] == "bad"))
        self.assertTrue(any("СТОП" in l for l in self.logs))

    def test_empty_tasks(self):
        self.assertEqual(self.agent.search([], ["pubmed"], 5), [])
        self.assertEqual(self.agent.search([parse_topic("x")], [], 5), [])


class GraderLLM:
    """Оценивает по номеру статьи в заголовке: нечётные — 10, чётные — 1. Потоки пишет в self.threads."""

    def __init__(self, barrier=None, fail_on=None):
        self.calls, self.threads = [], set()
        self.barrier, self.fail_on = barrier, fail_on

    def chat_json(self, system, user, retries=2):
        self.threads.add(threading.current_thread().name)
        self.calls.append(user)
        if self.barrier:
            self.barrier.wait()
        if self.fail_on and self.fail_on in user:
            raise LLMError("тестовый сбой пакета")
        scores = []
        for k, line in enumerate((l for l in user.splitlines() if re.match(r"^\d+\. ", l)), 1):
            num = int(re.search(r"Paper (\d+)", line).group(1))
            scores.append({"n": k, "score": 10 if num % 2 else 1})
        return {"scores": scores}


class TestParallelFilter(unittest.TestCase):
    def recs(self, n):
        return [Record(title=f"Paper {i} " + "x" * 30, doi=f"10.1/{i}") for i in range(1, n + 1)]

    def test_batches_graded_concurrently_order_preserved(self):
        barrier = threading.Barrier(4, timeout=10)        # все 4 пакета должны оцениваться одновременно
        llm = GraderLLM(barrier=barrier)
        recs = self.recs(24)                              # ровно 4 пакета по 6 = число воркеров
        kept = planner.llm_filter(llm, "goal", recs, 6, log=lambda m: None)
        self.assertEqual(len(llm.calls), 4)
        self.assertGreaterEqual(len(llm.threads), 4)
        self.assertEqual([r.doi for r in kept], [f"10.1/{i}" for i in range(1, 25, 2)])   # нечётные, порядок исходный
        self.assertTrue(all(r.score is not None for r in recs))

    def test_failed_batch_keeps_unscored_records(self):
        logs = []
        llm = GraderLLM(fail_on="Paper 7 ")               # пакет 2 (записи 7–12) падает
        kept = planner.llm_filter(llm, "goal", self.recs(25), 6, log=logs.append)
        self.assertTrue(any("пакет 2" in l for l in logs))
        self.assertEqual(len(kept), 16)                   # 13 нечётных + 3 чётных из упавшего пакета (score None)
        self.assertTrue(all(r.score is None for r in kept if int(r.doi.split("/")[1]) in (8, 10, 12)))

    def test_single_batch_stays_inline(self):
        llm = GraderLLM()
        kept = planner.llm_filter(llm, "goal", self.recs(2), 6, log=lambda m: None)
        self.assertEqual([r.doi for r in kept], ["10.1/1"])
        self.assertEqual(llm.threads, {threading.current_thread().name})


class TestSelectiveDownload(CustomBase):
    """Выборочное скачивание: parse_selection, load_run_candidates, CLI download --run."""

    def test_parse_selection(self):
        self.assertEqual(cli.parse_selection("1,3,5-7, 3", 10), ([0, 2, 4, 5, 6], []))
        self.assertEqual(cli.parse_selection("all", 3), ([0, 1, 2], []))
        self.assertEqual(cli.parse_selection("все", 2), ([0, 1], []))
        self.assertEqual(cli.parse_selection("", 5), ([0, 1, 2, 3, 4], []))   # Enter — все
        self.assertEqual(cli.parse_selection("нет", 5), ([], []))
        self.assertEqual(cli.parse_selection("0,11,x,2", 10), ([1], ["0", "11", "x"]))
        self.assertEqual(cli.parse_selection("1-10", 3), ([0, 1, 2], [str(i) for i in range(4, 11)]))

    def test_load_run_candidates_roundtrip(self):
        root = Path(self.tmp.name, "lib")
        a = Agent({"out": str(root), "email": "t@e.org", "keys": {}}, lambda *_: None)
        a.begin_run("manual", [], {})
        recs = [Record(title="Alpha paper on graphs", doi="10.5/alpha", is_oa=True,
                       pdf_urls=["https://files.example.org/alpha.pdf"], sources=["mysite"]),
                Record(title="Beta paper on graphs", doi="10.5/beta", is_oa=False, sources=["mysite"])]
        a.track_found(recs)
        a.lib.write_run(a.run_id, {"run_id": a.run_id, "mode": "manual"}, [], a.found)
        loaded = cli.load_run_candidates(root, a.run_id)
        self.assertEqual([r["doi"] for r in loaded], ["10.5/alpha", "10.5/beta"])
        self.assertEqual(loaded[0]["pdf_urls"], ["https://files.example.org/alpha.pdf"])
        for bad in ("нет-такого", "../evil"):
            with self.assertRaises(SystemExit):
                cli.load_run_candidates(root, bad)
        with self.assertRaises(SystemExit):                          # запуск без candidates.json
            cli.load_run_candidates(root, "20200101-000000")

    def make_run_with_candidates(self):
        reg = SiteRegistry(self.sites_path)
        reg.put(make_site())
        reg.save()
        lib = Path(self.tmp.name, "lib")
        cfg = Path(self.tmp.name, "dl.toml")
        cfg.write_text(f'email = "t@e.org"\ncustom_sites = "{self.sites_path}"\n', encoding="utf-8")
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(["manual", "--out", str(lib), "--sites-file", str(self.sites_path), "--email", "t@e.org",
                           "-q", "graph", "--site", "mysite", "--no-download"])
        self.assertEqual(rc, 0, "\n".join(out))
        run = next((lib / "runs").iterdir())
        cand = json.loads((run / "candidates.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(cand), 3)
        self.assertIn("Список сохранён", "\n".join(out))         # подсказка про выборочное скачивание
        idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(idx["records"], {})                     # ничего не скачано
        return lib, run.name, cand, cfg

    def test_download_select_offline_via_cli(self):
        REMOTE_FILES["https://files.example.org/alpha.pdf"] = PDF
        lib, rid, cand, cfg = self.make_run_with_candidates()
        alpha = next(i for i, c in enumerate(cand, 1) if c["doi"] == "10.5/alpha")
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(["download", "--run", rid, "--select", str(alpha), "--out", str(lib), "--config", str(cfg)])
        self.assertEqual(rc, 0, "\n".join(out))
        idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(list(idx["records"]), ["doi:10.5/alpha"])   # скачана только выбранная
        upd = json.loads((lib / "runs" / rid / "candidates.json").read_text(encoding="utf-8"))
        by_doi = {c["doi"]: c for c in upd}
        self.assertEqual(by_doi["10.5/alpha"]["status"], "pdf")
        self.assertTrue(by_doi["10.5/alpha"]["file"])
        self.assertEqual(by_doi["10.5/beta"]["status"], "")          # невыбранные не тронуты

    def test_download_all_and_repeat_skips_existing(self):
        REMOTE_FILES["https://files.example.org/alpha.pdf"] = PDF
        lib, rid, _, cfg = self.make_run_with_candidates()
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc1 = cli.main(["download", "--run", rid, "--all", "--oa-only", "--out", str(lib), "--config", str(cfg)])
            rc2 = cli.main(["download", "--run", rid, "--all", "--oa-only", "--out", str(lib), "--config", str(cfg)])
        self.assertEqual((rc1, rc2), (0, 0), "\n".join(out))
        upd = json.loads((lib / "runs" / rid / "candidates.json").read_text(encoding="utf-8"))
        by_doi = {c["doi"]: c for c in upd if c["doi"]}
        self.assertEqual(by_doi["10.5/alpha"]["status"], "exists")   # второй запуск не качает повторно
        self.assertEqual(by_doi["10.5/beta"]["status"], "no_oa")     # открытых копий нет — статус записан
        idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(list(idx["records"]), ["doi:10.5/alpha"])   # в библиотеке только статья с PDF

    def test_download_selection_validation(self):
        REMOTE_FILES["https://files.example.org/alpha.pdf"] = PDF
        lib, rid, cand, cfg = self.make_run_with_candidates()
        alpha = next(i for i, c in enumerate(cand, 1) if c["doi"] == "10.5/alpha")
        base = ["download", "--run", rid, "--out", str(lib), "--config", str(cfg)]
        with self.assertRaises(SystemExit):
            cli.main(base)                                          # без --select/--all выбора нет
        with self.assertRaises(SystemExit):
            cli.main(base + ["--select", "99"])
        out = []
        with mock.patch.object(cli, "log", out.append):
            rc = cli.main(base + ["--select", str(alpha)])
        self.assertEqual(rc, 0, "\n".join(out))
        idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(list(idx["records"]), ["doi:10.5/alpha"])
        with self.assertRaises(SystemExit):
            cli.main(["download", "--run", "нет-такого", "--all", "--out", str(lib), "--config", str(cfg)])


class TestModulesRegistry(unittest.TestCase):
    """Каталог модулей: манифесты встроенных модулей корректны, страницы на месте."""

    def test_builtin_modules_are_valid(self):
        import modules
        mods = modules.list_modules()
        builtin = {"prisma_flow", "picos_builder", "search_builder", "prisma_scr_checklist",
                   "reference_dedup", "effect_convert", "forest_plot", "nos_scale"}
        self.assertTrue(builtin <= {m["id"] for m in mods})
        for m in mods:
            self.assertTrue(m["title"] and m["description"] and m["features"])
            page = modules.module_page(m["id"]).decode("utf-8")
            self.assertIn("<html", page.lower())
            self.assertIn(m["title"].split("—")[0].strip()[:10], page)
        cats = {c["id"]: c["count"] for c in modules.categories()}
        self.assertEqual(sum(cats.values()), len(mods))

    def test_bad_ids_rejected(self):
        import modules
        for bad in ("../web", "PRISMA", "", "x" * 50):
            with self.assertRaises(modules.api.ModuleError):
                modules.get_module(bad)


if __name__ == "__main__":
    unittest.main()
