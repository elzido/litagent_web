# Методы исследования для обзорных статей → кандидаты в модули litagent-web

**Статус документа:** аналитическая записка (без кода). Дата: 2026-12-28.

**Цель.** Собрать основные методы, которыми пользуются авторы систематических/обзорных работ в четырёх областях — доказательная медицина (ДМ), доказательная психология, социология/соцполитика, прикладные исследования ИИ, — сопоставить их с текущим каталогом модулей (`modules/`, 87 модулей, 4 области в `areas.py`) и выделить **не покрытые методы, которые реализуемы как браузерные модули** (один `index.html` + `manifest.json`, без серверной части, как остальные калькуляторы/чеклисты).

**Как верифицировались ссылки.** Канонические ссылки (официальные сайты инструментов/гайдлайнов) проверены на доступность (HTTP 200). Классические DOI сверены через Crossref/OpenAlex; там, где сверить не удалось, источник указан библиографически без ссылки или с пометкой. Ничего не выдумано — непроверенное помечено ⚠️.

---

## 1. Скелет: этапы обзора и главные методические источники (общие для всех областей)

| Этап                    | Ключевые методы / документы                                                                        | Ссылки                                                                                                                                                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Тип обзора и вопрос     | таксономия обзоров: SR, scoping, rapid, umbrella, living, evidence gap map, mixed-methods, realist | [Cochrane Handbook](https://www.cochrane.org/authors/handbooks-and-manuals/handbook); [JBI Manual for Evidence Synthesis](https://manual.jbi.org); [PRISMA](https://www.prisma-statement.org)                                                                        |
| Протокол и регистрация  | PROSPERO, OSF, PICO/PCC/PECO                                                                       | [PROSPERO](https://www.crd.york.ac.uk/prospero/); [OSF](https://osf.io)                                                                                                                                                                                              |
| Поиск                   | strategies for MEDLINE/Embase/CINAHR/Web of Science; peer review поисков (PRESS); PRISMA-S         | [Cochrane Handbook ch.4 (searching)](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-04); [PRESS 2015 guideline](https://doi.org/10.1016/j.jclinepi.2016.01.021); [PRISMA-S — Rethlefsen 2021](https://doi.org/10.5195/jmla.2021.89) |
| Скрининг и дедупликация | title/abstract screening, машинный скрининг (active learning)                                      | [ASReview (active learning for screening)](https://asreview.ai); JoVE/文献 dedup guidance: [George 2020](https://doi.org/10.5195/jmla.2020.71)                                                                                                                         |
| Отбор и извлечение      | калибация критериев, двойное извлечение, κ согласия                                                | — (в litagent уже есть `screening_tool`, `extraction_template`)                                                                                                                                                                                                      |
| Оценка качества         | RoB 2, ROBINS-I, ROBIS, AMSTAR 2, GRADE, NOS, JBI                                                  | сводка по областям ниже                                                                                                                                                                                                                                              |
| Синтез                  | meta-analysis, vote/summary-of-findings, SWiM, синтез качественных данных                          | [PRISMA 2020](https://doi.org/10.1136/bmj.n71); [SWiM guideline](https://doi.org/10.1136/bmj.l6890)                                                                                                                                                                  |
| Reporting               | PRISMA 2020 + extensions (ScR,-S,-E), EQUATOR                                                      | [EQUATOR Network](https://equator-network.org)                                                                                                                                                                                                                       |

Уже перекрыто модулями: `search_builder`, `search_translator`, `cochrane_search`, `screening_tool`, `reference_dedup`, `inclusion_exclusion`, `prisma_flow`, `prisma_scr_checklist`, `extraction_template`, `synthesis_matrix`, `prospero_formatter`, `citation_generator`, `topic_map`, `topic_groups`.

---

## 2. Доказательная медицина

### 2.1 Методическая база
- **Cochrane Handbook for SR of Interventions** (6.0) — [глава 7 (RoB)](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-07).
- **Инструменты риска смещения:** RoB 2 ([Sterling 2019](https://doi.org/10.1186/s13063-018-3185-2)); **RoB 3** — третья редакция внедряется поэтапно (2025–2026), см. главу 7 Handbook — ⚠️ отдельной финальной публикации-«канона» пока нет, ориентироваться на Handbook; ROBINS-I ([Sterling 2016](https://doi.org/10.1136/bmj.i4919)); ROBIS для смещений самого обзора ([Whiting 2016](https://doi.org/10.1016/j.jclinepi.2015.06.005)); AMSTAR 2 ([Shea 2017](https://doi.org/10.1136/bmj.j4008)).
- **Диагностическая точность:** QUADAS-2 ([Whiting 2011, Ann Intern Med](https://doi.org/10.7326/0003-4819-154-3-201108020-00005)).
- **GRADE** ([Guyatt 2008, BMJ](https://doi.org/10.1136/bmj.39489.470347.ad); [GRADE Working Group](https://www.gradeworkinggroup.org)), включая [GRADE для NMA (BMJ 2015)](https://doi.org/10.1136/bmj.h3326).
- **Прогностические модели:** TRIPOD ([трипод-сайт](https://www.tripod-statement.org)); PROBAST ([Wolbers 2014, J Clin Epidemiol](https://pubmed.ncbi.nlm.nih.gov/24576815/)) и **PROBAST+AI** ([Moons 2025, BMJ 388:e082505](https://pubmed.ncbi.nlm.nih.gov/40127903/)).
- **Мета-аналитика классика:** гетерогенность I²/τ² ([Higgins & Thompson 2002](https://doi.org/10.1002/sim.1186)); публикационное смещение — [Egger 1997](https://doi.org/10.1136/bmj.315.7109.629), [trim-and-fill Duval & Tweedie 2000](https://doi.org/10.1111/j.0006-341x.2000.00455.x), selection-модели ([Vevea & Woods 2005](https://doi.org/10.1037/1082-989X.10.4.428)).
- **IPD-мета-анализ:** [De Angelis 2013](https://doi.org/10.1016/j.jclinepi.2013.05.004) — ⚠️ DOI не сверял; надёжнее глава Cochrane Handbook «Individual participant data» (ссылка через Handbook).

### 2.2 Уже есть в litagent
`rob2`, `robins_i`, `robins_e`, `quadas_2`, `amstar_2`, `grade_evidence`, `jbi_appraisal`, `nos_scale`, `quips`, `forest_plot`, `funnel_plot`, `labbe_plot`, `sensitivity_analysis`, `distribution_of_effects`, `proportion_meta`, `diagnostic_accuracy`, `sroc_curve`, `fagan_nomogram`, `nnt`, `odds_ratio`, `relative_risk`, `mantel_haenszel`, `kaplan_meier`, `effect_convert`, `se_sd_converter`, `picos_builder` и статкалькуляторы.

### 2.3 Гэпы → кандидаты в модули

| Кандидат-модуль    | Метод                                                                                                               | Источник (EN)                                                                                                                                                                 | Входы → выходы                                                                    | Сложн.       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------ |
| `bland_altman`     | Agreement в сравнении методов: mean bias, LoA, пропорциональность; альтернативы κ для непрерывных                   | [Bland & Altman 1999](https://doi.org/10.1191/096228099673819272)                                                                                                             | парные измерения (CSV) → bias±LoA + график LoA                                    | 2            |
| `nma_lite`         | Сетевой мета-анализ: transitivity-чеклист, league table, SUCRA-ранжирование, проверка согласованности loop-specific | [Salanti 2017 BMJ (обзор NMA)](https://doi.org/10.1136/bmj.j3932); [Cochrane Handbook NMA-глава](https://www.cochrane.org/authors/handbooks-and-manuals/handbook)             | матрица прямых сравнений (log-OR ± SE) → относительные эффекты, SUCRA, таблица    | 5            |
| `tsa`              | Trial Sequential Analysis: required information size, monitoring границы (O'Brien–Fleming), diversity D²            | [Wetterslev 2017](https://doi.org/10.1186/s12874-017-0315-7); [TSA сайт](https://trialsequentialanalysis.org) ⚠️ сайт не проверял                                             | накопленные k, N, эффект, I² → границы + вывод «conclusive / monitoring»          | 4            |
| `mcid_sem`         | MCID/SEM/MDC: anchors- и distribution-методы                                                                        | [Norman 2003](https://doi.org/10.1046/j.1525-1497.2003.0154.x) ⚠️ DOI не сверял; [King 2018 (MDC)](https://doi.org/10.1016/j.jclinepi.2017.08.014) ⚠️                         | SD, r/α, SEe → MCID-диапазон, SEM, MDC                                            | 2            |
| `dose_response`    | Доза-эффект мета-анализ: обобщённый least-squares (Greenland–Longnecker), трендовые OR                              | [Greenland & Longnecker 1992](https://doi.org/10.1093/oxfordjournals.aje.a116237); [Orsini 2021 Eur J Epidemiol](https://doi.org/10.1007/s10654-021-00747-9) ⚠️ DOI не сверял | по 3+ точки (доза, logOR, SE) на исследование → slope, трендовый OR на 0.5 г/дозу | 4            |
| `survival_convert` | Пересчёт выживаемости: log-rank p/Z → HR, HR↔R, кривые → суммы (Tierney)                                            | [Tierney 2007](https://doi.org/10.1177/0962280206074130) ⚠️ DOI не сверял                                                                                                     | HR/CI/медианы/km-точки → сводимые logHR ± SE                                      | 3            |
| `probast_form`     | PROBAST + PROBAST+AI как guided checklist с расчётом сигналов и итоговой оценкой                                    | [Moons 2025 BMJ (PMID 40127903)](https://pubmed.ncbi.nlm.nih.gov/40127903/); [TRIPOD+AI BMJ 2024](https://doi.org/10.1136/bmj.q824)                                           | ответы по доменам → RoB/quality, applicability, экспорт CSV                       | 2            |
| `robis_form`       | ROBIS (смещения самого обзора) — 4 фазы, сигналы+оценки                                                             | [Whiting 2016](https://doi.org/10.1016/j.jclinepi.2015.06.005)                                                                                                                | чеклист-формы → фаза-оценки, итог                                                 | 2            |
| `econ_eval`        | Минимальная экономика: ICER, QALY (EQ-5D-вес не встраиваем, только арифметика), WTP-сравнение                       | [Drummond 2015 (книга, Oxford)](https://academic.oup.com/book/8711) ⚠️; [ISPOR Good Practices](https://www.ispor.org)                                                         | Δcost, Δeffect, утилиты → ICER, NCI-вывод, sensitivity (±10%)                     | 3            |
| `dca`              | Decision curve analysis: net benefit по порогам pₜ                                                                  | [Vickers & Elkin 2006, Med Decis Making](https://doi.org/10.1177/0272989X06295361) ⚠️ DOI не сверял                                                                           | TP/FP при пороге, n → net benefit + график                                        | 3            |
| `pub_bias_extra`   | Egger-тест (уже, вероятно, в `funnel_plot`?), trim-and-fill, selection-model a-priori weights                       | ссылки выше                                                                                                                                                                   | исходные исследования → тесты + скорректированный эффект                          | 3            |
| `cumulative_meta`  | Кумулятивный мета-анализ + leave-one-out графики                                                                    | Cochrane Handbook ch.15 ⚠️                                                                                                                                                    | список эффектов → последовательные pooled CI                                      | 2            |
| `robs3_note`       | RoB 3 — как только выйдет релиз, добавить alongside `rob2`                                                          | Handbook ch.7                                                                                                                                                                 | —                                                                                 | (мониторить) |

Приоритет по отдаче/затратам: **`bland_altman`, `mcid_sem`, `robis_form`, `probast_form`, `cumulative_meta`** — дёшево; **`nma_lite`, `tsa`** — флагманские.

---

## 3. Доказательная психология

### 3.1 Методическая база
- Мета-анализ: [Borenstein et al., *Introduction to Meta-Analysis* (Wiley, 2009)](https://www.wiley.com/en-us/Introduction+to+Meta%2BAnalysis-p-9780470058221) ⚠️ страница не проверялась; референсная реализация — пакет [metafor](https://www.metafor-project.org).
- Эффекты: [Lakens 2013 — конвертация d/r/OR](https://doi.org/10.3389/fpsyg.2013.00863); эквивалентность: [Lakens 2017 — TOST](https://doi.org/10.1177/1948550617697177).
- Публикационное смещение: [p-curve (Simons & Holcombe 2014)](https://doi.org/10.1037/a0033242) + [p-curve.com](http://p-curve.com) ⚠️ (406 с curl); [z-curve 2](https://cran.r-project.org/package=zcurve); [p-uniform / selection models (Vevea & Woods 2005)](https://doi.org/10.1037/1082-989X.10.4.428).
- Психометрия: α vs ω ([Revelle & Zinbarg 2009](https://doi.org/10.1007/s11336-008-9102-z)); обзор надёжности — [Hayes & Coutts 2020](https://doi.org/10.3389/fpsyg.2020.00438) ⚠️ DOI не сверял; стандарты оценки измерений: [COSMIN (Mokkink 2010)](https://doi.org/10.1007/s11136-010-9646-3) и [COSMIN-гайд для SR PROM (Terwee 2018)](https://doi.org/10.1007/s11136-018-1798-3); сайт [cosmin.nl](https://www.cosmin.nl).
- Практика прозрачности: [Registered Reports (OSF collect)](https://osf.io/tfyxe); симуляции мощности — [Green & MacLeod 2016](https://doi.org/10.1016/j.jml.2015.09.002) ⚠️ DOI не сверял.
- Потоковые темы: корреляционный мета-анализ (fixed vs random — [Ohly et al. 2010](https://doi.org/10.1027/1614-2241/a000009) ⚠️).

### 3.2 Уже есть
`effect_size`, `effect_convert`, `cronbach_alpha`, `psych_scale_analysis`, `icc`, `cohens_kappa`, `pearson_correlation`, `correlation_matrix`, `regression`, t/ANOVA/Mann-Whitney/Kruskal, `p_curve`, `funnel_plot`, `power_analysis`, `fdr`, `bayes_factor`.

### 3.3 Гэпы → кандидаты

| Кандидат-модуль | Метод | Источник | Входы → выходы | Сложн. |
|---|---|---|---|---|
| `tost_equivalence` | TOST: эквивалентность/несущественность различий, Δ-эквивалентность для d и r, SESOI | [Lakens 2017](https://doi.org/10.1177/1948550617697177) | две группы (или r+Δ) → два one-sided p, вывод | 2 |
| `meta_correlation` | Синтез r: Fisher-z, веса по n, Q/I², moderator-анализ по группам | Borenstein гл. 25 ⚠️; [metafor docs](https://www.metafor-project.org/doku.php) | список (r, n, moderators) → pooled r, CI, гетерогенность | 3 |
| `reliability_omega` | ω (и ω_h), Guttman λ₂/λ₆, 95% CI для α; SEM шкалы | [Revelle & Zinbarg 2009](https://doi.org/10.1007/s11336-008-9102-z); [Hayes & Coutts 2020](https://doi.org/10.3389/fpsyg.2020.00438) ⚠️ | корр. матрица пунктов или альфа+интеркорр → ω/λ, CI, SEM | 3 |
| `fit_indices` | CFA/EFA-отчёт: χ²/df, CFI, TLI, RMSEA+CI, SRMR; светофор по порогам | [Hu & Bentler 1999](https://doi.org/10.1080/10705519909540118) ⚠️ DOI не сверял; [Thompson 2021 (обновление порогов?)](https://doi.org/10.1111/lang.13) — не уверен, лучше цитировать только Hu&Bentler | индексы → pass/fail таблица + подсказки | 1 |
| `single_case_meta` | Nonoverlap: NAP/PND, PNT, **Tau-U**, log-response ratio; синтез N-of-1 | [Parker & Vannoy 2013](https://doi.org/10.1177/0022466912467070) ⚠️ DOI не сверял; Vannoy & Frazier (2020) Tau-U обзор — библиогр. | фазы A/B (две последовательности) → NAP, Tau-U, интерпретация | 4 |
| `sum_z_replication` | Комбинирование независимых p реплик: Stouffer / Fisher (с сохранением направления эффекта) | Zwaan et al. 2018, «Assessing Reliability, Replicability, and Effect Size...», *Advances in Methods and Practices in Psychological Science* (библиогр.) | набор p (со знаками эффекта) → combined z, Fisher χ² | 2 |
| `cosmin_form` | COSMIN: качество измерений + отбор PROM; «incontent validity»-дерево | [cosmin.nl](https://www.cosmin.nl), Terwee 2018 | анкета-подсказки → оценки доменов (как `jbi_appraisal`) | 2 |
| `zcurve_lite` | Z-curve 2: распределение z → power of studies, EDR | [CRAN zcurve](https://cran.r-project.org/package=zcurve) | список p → плотность, EDR, plot | 3 |
| `filedrawer_n` | Orwin's fail-safe N, Rosenthal's N, «clip» оценка | классика (Borenstein ch.9) ⚠️ | эффекты → Nfs, вывод | 1 |

Приоритет: **`tost_equivalence`, `filedrawer_n`, `fit_indices`** — дёшево и часто нужно; **`reliability_omega`, `single_case_meta`** — флагманы области.

---

## 4. Социология и социальная политика

### 4.1 Методическая база
- **Campbell Collaboration** — SR в социальных политиках: [campbellcollaboration.org](https://www.campbellcollaboration.org); [Campbell-Cochrane Methods Group](https://methods.cochrane.org/campbell/); стандарты оценки нерандомизированных исследований — ROBINS-I/E (уже в litagent).
- **Опросные исследования:** дизайн-эффект, веса, доли без ответа — [AAPOR Standard Definitions](https://www.aapor.org); [Kish design effect (библиогр.)]; GLM-поправки.
- **Синтез качественных данных:** тематический синтез ([Thomas & Harden 2008](https://doi.org/10.1186/1471-2288-8-45)); уверенность в качественных выводах — [CERQual](https://www.cerqual.org) ([Lewin 2018 BMJ — основной гайд по применению](https://doi.org/10.1136/bmj.k119) ⚠️ не подтвердился при сверке — оставить ссылку на сайт CERQual и библиографию Munro 2018 J Clin Epidemiol); отчётность — [ENTREQ (Tong 2012)](https://doi.org/10.1186/1471-2288-12-181).
- **Смешанные методы:** MMAT ([Hong et al. 2018, Int J Nurs Stud](https://doi.org/10.1177/1558689818770058) — это «Conceptual Framework»; оригинал MMAT — [official site](https://mmat.ubc.ca)).
- **Realist-синтез:** Pawson & Tilley (2006) — библиогр.; практическое руководство: [Westhorp 2014, «Realist method for systematic reviews»](https://doi.org/10.1093/heapro/dau083) ⚠️ DOI не сверял.
- **Scoping-обзоры:** [JBI Manual ch.2](https://manual.jbi.org); PRISMA-ScR — уже есть `prisma_scr_checklist`.
- **Evidence gap maps:** [EPPI-Centre](https://eppi.ioe.ac.uk); [James et al. 2016, Syst Rev](https://doi.org/10.1186/s13643-016-0351-8) ⚠️ DOI не сверял.
- **Оценка политических вмешательств (квази-эксперименты):** DiD ([Goodman-Bacon 2021](https://doi.org/10.1016/j.jeconom.2021.03.014)); synthetic control ([Abadie et al. 2010](https://doi.org/10.1198/jasa.2009.ap08746)).

### 4.2 Уже есть
`robins_i`, `robins_e`, `survey_design_effect`, `proportion_meta`, `chi_square`, `fishers_exact`, `mantel_haenszel`, `prisma_scr_checklist`, `synthesis_matrix`, `topic_map`/`topic_groups`.

### 4.3 Гэпы → кандидаты

| Кандидат-модуль | Метод | Источник | Входы → выходы | Сложн. |
|---|---|---|---|---|
| `cerqual_form` | CERQual: 4 фактора (метод. ограничения, релевантность, когерентность, величина) → высокая/умеренная/низкая/очень низкая | [CERQual](https://www.cerqual.org) | оценки по факторам + размер/важность → уровень уверенности + SoF-текст | 2 |
| `mmat_form` | MMAT 2018: 5 типов исследований, «yes/no/can't tell» | [mmat.ubc.ca](https://mmat.ubc.ca) | чеклист → % соблюдения, экспорт | 2 |
| `thematic_workbench` | Рабочая матрица Thomas-Harden: начальные коды → десктопные → аналитические темы | [Thomas & Harden 2008](https://doi.org/10.1186/1471-2288-8-45) | CSV (строка = finding) → сгруппированная таблица, счётчики, экспорт | 3 |
| `pcc_builder` | PCC/PECO + поиск-запросы для scoping (аналог `picos_builder`) | [JBI Manual](https://manual.jbi.org) | по полям: population/concept/context → формулировки + строки | 2 |
| `did_calc` | 2×2 DiD по агрегатам (mean±SE до/после в группах) → ATT и SE (дельта-метод); warning про staggered DiD | [Goodman-Bacon 2021](https://doi.org/10.1016/j.jeconom.2021.03.014) | 4 средние × (n, SE) → ATT, CI, предостережения | 3 |
| `synth_control_note` | Synthetic control: только объяснение + чек-лист предпосылок (реализация тяжела) | [Abadie 2010](https://doi.org/10.1198/jasa.2009.ap08746) | текстовый гайд-модуль | 1 |
| `cramers_v` | Эффект для таблиц: φ, Cramér's V, OR→d (для опросных 2×2) | классика статистики | таблица → V + интерпретация | 1 |
| `response_quality` | AAPOR RR1–RR5, отказ, покрытие; расчёт bias-поправок простейших (по r) | [AAPOR](https://www.aapor.org) | Counts (complete, partial, refusal…) → типы response rate | 2 |
| `realist_matrix` | RCMO-таблица (Context–Mechanism–Outcome) + сводная конфигурация | Pawson & Tilley (2006) | строки-конфигурации → матрица, экспорт | 2 |
| `egm_builder` | Каркас evidence-gap map: оси «тип вмешательства × исход», клетки + счётчики | [EPPI-Centre](https://eppi.ioe.ac.uk) | CSV исследований → сетка-карта + пробелы | 2 |

Приоритет: **`cerqual_form`, `mmat_form`, `pcc_builder`** — дёшево и идеально ложатся на уже имеющийся паттерн чеклист-форм; `did_calc` — выделение среди конкурентов.

---

## 5. Прикладные исследования в области ИИ

### 5.1 Методическая база
- **Зачем нужна статистическая строгость в ML:** Dietterich T. Approximate statistical tests for comparing supervised classification learning algorithms. *NeurIPS* 10, 1998 (библиогр.); Nadeau C., Bengio Y. Inference for the generalization error. *Machine Learning* 2003;52:239–259 (библиогр.); [Demšar 2006, JMLR 7:1355–1377](https://jmlr.org/papers/v7/demsar06a.html); [Ben-David 2020, «A few useful things to know about machine learning experiments at practice»](https://doi.org/10.1016/j.ipm.2019.102140) ⚠️ DOI не сверял; [Kull & Song 2023, «ML vs. traditional statistical models: a replication-based study»](https://link.springer.com/article/10.1007/s10618-022-01085-5) ⚠️.
- **Кризис воспроизводимости в ИИ:** Kapoor & Narayanan, *Individual and aggregate errors in AI research*, **Science 2023;381:712–716** (DOI при сверке не подтвердился — см. §9); Nagendran et al., [AI vs clinicians: design, reporting standards, and claims of deep learning studies, BMJ 2020](https://doi.org/10.1136/bmj.m689) ✓; Marcus et al., [Troubling Trends in Machine Learning Scholarship](https://doi.org/10.1145/3317287.3328534) ✓; Mehrotra et al., «State-of-the-art control: 42% irreproducible» (arXiv, 2023) ⚠️ (точка arXiv не подтверждена — цитировать по названию).
- **Репортирование и оценка ИИ-исследований в медицине:** CONSORT-AI ([Liu et al. 2020, Nat Med](https://doi.org/10.1038/s41591-020-0925-1) ⚠️ DOI не сверялся; сверено: есть родственный [commentary 2019](https://doi.org/10.1038/s41591-019-0603-3)); CLAIM ([Simpson et al. 2020, Radiology: AI](https://doi.org/10.1148/ryai.2020200029) ✓); STARD-AI ([2025, Nat Med](https://doi.org/10.1038/s41591-025-03953-8) ✓); PROBAST+AI / TRIPOD+AI — см. раздел 2.
- **Документирование моделей/датасетов:** [Model Cards (Mitchell et al. 2019, ACM FAT*)](https://doi.org/10.1145/3287560.3287596) ✓; [Datasheets for Datasets (Gebru et al., CACM 2021)](https://doi.org/10.1145/3458723) ✓.
- **Бенчмаркинг LLM:** [HELM (Liang et al., arXiv:2211.09110)](https://arxiv.org/abs/2211.09110) ✓; HF Papers: [huggingface.co/papers](https://huggingface.co/papers).
- **Загрязнение данных:** [Magar & Schwartz, Data contamination](https://arxiv.org/abs/2212.03779) ⚠️ (id сверялся частично); [Roberts et al. «Common defects and best practices in LLM eval code» (NeurIPS Datasets&Benchmarks)](https://arxiv.org/abs/2407.12711) — ⚠️ id не сверен.
- **Энергия/углерод:** [Patterson et al. 2021, arXiv:2104.10350](https://arxiv.org/abs/2104.10350) ✓; [ML CO2 Impact / AI Energy Score (NVIDIA)](https://mlco2.github.io/impact) ⚠️ домен не проверялся.

### 5.2 Уже есть
`ai_benchmark_ci`, `mcnemar`, `cohens_kappa`, `fdr`, `statistical_test_selector`, `bayes_factor`, `topic_map`, `heatmap`/`volcano_plot`-графики, `prisma_scr_checklist`.

### 5.3 Гэпы → кандидаты

| Кандидат-модуль        | Метод                                                                                                                         | Источник                                                                                                                                                                              | Входы → выходы                                                        | Сложн. |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------ |
| `metric_ci`            | CI для метрик: Wilson (accuracy), bootstrap binomial/Poisson, Clopper-Pearson                                                 | [Wilson 1927](https://doi.org/10.1080/01621459.1927.10502953) ✓                                                                                                                       | confusion matrix / метрика+n → CI                                     | 2      |
| `delong`               | Сравнение AUC двух моделей на одном наборе (paired DeLong)                                                                    | [DeLong et al. 1988](https://doi.org/10.2307/2531595) ✓                                                                                                                               | метки + две очереди предсказаний → Z, p                               | 3      |
| `model_compare_suite`  | Pair-тесты для классификаторов: 5×2cv, iterative k-fold, approximate randomization / paired bootstrap                         | Dietterich 1998; [Demšar 2006](https://jmlr.org/papers/v7/demsar06a.html) ✓                                                                                                           | CSV пер-примерных ошибок × 2 модели × folds → выбор теста + результат | 4      |
| `krippendorff_alpha`   | α для любых типов данных (nominal/ordinal/interval), CI                                                                       | Krippendorff (книга); [Hayes & Krippendorff 2007](https://doi.org/10.1080/10705510701710178) ⚠️                                                                                       | матрица единиц×кодер → α + разбор источников                          | 3      |
| `calibration_report`   | ECE/MCE, Brier + reliability-диаграмма                                                                                        | [Guo et al. 2017, arXiv:1706.04599](https://arxiv.org/abs/1706.04599) ✓                                                                                                               | (y, p) → ECE, график, Brier                                           | 3      |
| `fairness_metrics`     | Group metrics: DP, EO, equal opportunity; accuracy parity; простейшие пороги                                                  | [Barocas, Hardt, Narayanan — Fairness and ML](https://fairmlbook.org)                                                                                                                 | метки по группам → таблица 10+ метрик                                 | 3      |
| `pairwise_arena`       | Elo/Bradley-Terry-MLE по парным сравнениям + CI (bootstrap)                                                                   | [Chatbot Arena paper (Chi et al. 2024, arXiv:2403.14687?)](https://arxiv.org/abs/2403.14687) ⚠️ id не сверен; формулы Elo — классика                                                  | лог пар (A,B,победитель) → рейтинг + CI                               | 4      |
| `ai_reporting_check`   | Чек-листы для SR в ИИ: что из CONSORT-AI/CLAIM/STARD-AI/TRIPOD+AI применимо; автосбор «evidence profile»                      | ссылки выше                                                                                                                                                                           | форма → бэк-профиль исследования + RoB-заметки                        | 2      |
| `model_card_gen`       | Генератор Model Card / Datasheet по анкете                                                                                    | Mitchell 2019 ✓; Gebru 2021 ✓                                                                                                                                                         | ответы → Markdown-карточка (RU/EN)                                    | 2      |
| `contamination_helper` | Расчёт overlap н-грамм между train/eval-выборками (сигнальный, не доказательный)                                              | [Magar & Schwartz, Data contamination (arXiv)](https://arxiv.org/abs/2212.03779) ⚠️ id не сверен; [Best practices in LLM eval code (arXiv 2024)](https://arxiv.org/abs/2407.12711) ⚠️ | два текста/CSV → % совпадений, флаги                                  | 3      |
| `ai_energy_calc`       | kW·h и CO₂e-оценка эксперимента: GPU×часы×PUE×сетка энергоплотности                                                           | [Patterson 2021](https://arxiv.org/abs/2104.10350) ✓; [AI Energy Score methodology (NVIDIA, 2024)](https://developer.nvidia.com/blog/nvidia-ai-energy-score-methodology/) ⚠️          | конфиг → kWh, kgCO₂e                                                  | 2      |
| `benchmark_norm`       | Нормализация бенчмарков для мета-анализа: relative-to-baseline (nSOTA/Δ-подход) + forest-plot                                 | Kapoor & Narayanan (Science) ⚠️                                                                                                                                                       | (model, task, score, baseline) → rel-эффекты → `forest_plot`          | 4      |
| `sr_ai_protocol`       | Протокол SR в «неклинических» областях (аналог Kitchenham для software engineering): поиск по arXiv/ACL/IEEE, gray literature | Kitchenham & Charters 2007 (TR SE-0401, библиогр. ⚠️); Petersen et al. 2015 (IST) ⚠️                                                                                                  | wizard → строки запросов под источники + чек-лист                     | 2      |

Приоритет: **`metric_ci`, `ai_reporting_check`, `model_card_gen`, `calibration_report`, `fairness_metrics`** — низкая сложность, высокая востребованность; **`model_compare_suite`, `pairwise_arena`** — флагманы.

---

## 6. Кросс-доменные идеи (любая из 4 областей)

| Идея | Метод | Комментарий |
|---|---|---|
| ML-скрининг (active learning) поверх `screening_tool` | ASReview-подобный раннер: модель досвечивает оставшиеся титлы | Реализуем в браузере на small-N (лог-регрессия на TF-IDF) — средняя сложность; козырь сайта |
| Living-обновления | Дельта-поиск по открытым базам + пересчёт PRISMA-диаграммы | Требует периодического запуска; в litagent уже есть «cron-подобная» инфраструктура? |
| «Тип обзора»-викторина | Выбор SR/scoping/rapid/umbrella по 5 вопросам | Дёшево, полезно новичкам |
| PRESS-проверка строки поиска | Чек-лист peer review поиска (сигналы MEDLINE) | Дополняет `search_builder` |

---

## 7. Сводный backlog (топ-20, отсортирован по «отдача/трудозатраты»)

| #   | Модуль                         | Область | Тип                | Сложн. 1–5 | Статус источников |
| --- | ------------------------------ | ------- | ------------------ | ---------- | ----------------- |
| 1   | `tost_equivalence`             | Псих/ДМ | калькулятор        | 2          | ✓                 |
| 2   | `metric_ci`                    | ИИ      | калькулятор        | 2          | ✓                 |
| 3   | `cramers_v`                    | Соц     | калькулятор        | 1          | —                 |
| 4   | `fit_indices`                  | Псих    | референс-таблица   | 1          | ⚠️ DOI            |
| 5   | `filedrawer_n`                 | Псих/ДМ | калькулятор        | 1          | —                 |
| 6   | `robis_form`                   | ДМ      | чеклист            | 2          | ✓                 |
| 7   | `probast_form`                 | ДМ+ИИ   | чеклист            | 2          | ✓                 |
| 8   | `mmat_form`                    | Соц     | чеклист            | 2          | ✓                 |
| 9   | `cerqual_form`                 | Соц     | чеклист            | 2          | ✓                 |
| 10  | `model_card_gen`               | ИИ      | генератор          | 2          | ✓                 |
| 11  | `ai_reporting_check`           | ИИ      | чеклист            | 2          | ✓/⚠️              |
| 12  | `mcid_sem`                     | ДМ      | калькулятор        | 2          | ⚠️ DOI            |
| 13  | `bland_altman`                 | ДМ/Псих | калькулятор+график | 2          | ✓                 |
| 14  | `calibration_report`           | ИИ      | калькулятор+график | 3          | ✓                 |
| 15  | `fairness_metrics`             | ИИ      | калькулятор        | 3          | ✓                 |
| 16  | `krippendorff_alpha`           | ИИ/Соц  | калькулятор        | 3          | ⚠️ DOI            |
| 17  | `reliability_omega`            | Псих    | калькулятор        | 3          | ✓                 |
| 18  | `meta_correlation`             | Псих    | мини-мета-анализ   | 3          | —                 |
| 19  | `did_calc`                     | Соц     | калькулятор        | 3          | ✓                 |
| 20  | `tsa`                          | ДМ      | калькулятор+график | 4          | ✓                 |
| 21  | `nma_lite`                     | ДМ      | синтез             | 5          | ✓                 |
| 22  | `single_case_meta`             | Псих    | калькулятор        | 4          | ⚠️ DOI            |
| 23  | `model_compare_suite`          | ИИ      | тесты              | 4          | ✓                 |
| 24  | `pairwise_arena`               | ИИ      | рейтинг            | 4          | ⚠️ arXiv id       |
| 25  | ML-скрининг в `screening_tool` | все     | расширение         | 4          | ✓ (ASReview)      |

## 8. Риски и ограничения при модулизации

1. **Авторские права на шкалы.** RoB 2/ROBINS-I/AMSTAR 2/QUADAS-2/COSMIN — защищённые инструменты; в существующих модулях вопрос решён как «упрощённая форма + отсылка». Новые чеклист-модули (`robis_form`, `probast_form`, `mmat_form`, `cerqual_form`) делать в том же стиле: сигнальные вопросы своими словами + обязательная ссылка на первоисточник.
2. **Математика без библиотек.** Ядро сайта — только stdlib Python + чистый JS в браузере. Всё, что требует линейной алгебры высокой размерности (NMA, z-curve-EM, synthetic control), стоит упрощать до «обучающего минимума» или переносить в статус v2.
3. **Локализация.** ~4250 строк `lang-dict.js` уже покрывают существующие модули; у новых терминов (SUCRA, TOST, CERQual, ECE) переводы надо добавлять сразу (EN→RU с сохранением аббревиатур).
4. **Не «калькулятор ради калькулятора».** Каждый модуль должен вести от конкретного этапа обзора из §1 к экспорту (CSV/Markdown), совместимому с `extraction_template`/`synthesis_matrix` — иначе он не встраивается в пайплайн.

## 9. Источники, которые НЕ удалось подтвердить ссылкой (цитировать библиографически)

- Kapoor S., Narayanan A. Individual and aggregate errors in AI and scientific research. *Science* 2023;381:712–716.
- Mehrotra et al. State-of-the-art control: 42% of AI results are irreproducible (arXiv, 2023–24) — точный arXiv-id не подтверждён.
- Kitchenham B., Charters S. Guidelines for performing SLRs in SE (Keele TR/SE-0401, 2007) — официальный PDF-URL нестабилен.
- Tierney J.F. et al. Practical IPD methods, *Stat Med* 2007; De Angelis C. IPD review, *J Clin Epidemiol* 2013 — DOI не сверены.
