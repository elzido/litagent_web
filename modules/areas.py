"""Области систематических обзоров: карточки первого уровня вкладки «Модули».

Внутри области — поднабор модулей в научном порядке (сначала то, что делается чаще).
Эксклюзивные модули области (exclusive в манифесте) в общий каталог не попадают.
Аккаунт может дополнительно добавить модули из общего каталога внутрь области.
"""
from __future__ import annotations

# порядок = частота использования в типичном обзоре области
AREAS = {
    "evidence_medicine": {
        "title": "Доказательная медицина",
        "title_en": "Evidence-based medicine",
        "description": "Обзоры вмешательств и диагностических тестов в стиле Cochrane: RCT и нерандомизированные "
                       "исследования, пулинг эффектов, GRADE, клиническая значимость.",
        "description_en": "Cochrane-style reviews of interventions and diagnostic tests: RCTs and non-randomized studies, effect pooling, GRADE, clinical significance.",
        "icon": "check", "color": "#e08585",
        "modules": [
            "screening_tool", "reference_dedup", "prisma_flow", "rob2", "robins_i",
            "effect_size", "forest_plot", "funnel_plot", "sensitivity_analysis", "grade_evidence",
            "nnt", "relative_risk", "odds_ratio", "mantel_haenszel", "diagnostic_accuracy",
            "quadas_2", "sroc_curve", "proportion_meta", "effect_convert", "se_sd_converter",
            "sample_size", "power_analysis", "picos_builder", "search_builder", "search_translator",
            "extraction_template", "synthesis_matrix", "prospero_formatter", "citation_generator",
            "amstar_2", "kaplan_meier", "labbe_plot", "p_curve",
        ],
    },
    "evidence_psychology": {
        "title": "Доказательная психология",
        "title_en": "Evidence-based psychology",
        "description": "Обзоры психотерапии и психометрики: размеры эффекта d/g, надёжность шкал (α, ω, ICC), "
                       "корреляции и регрессии, publication bias, мощность.",
        "description_en": "Psychotherapy and psychometrics reviews: effect sizes d/g, scale reliability (α, ω, ICC), correlations and regressions, publication bias, power.",
        "icon": "stars", "color": "#b48fe0",
        "modules": [
            "screening_tool", "reference_dedup", "prisma_flow", "effect_size", "cronbach_alpha",
            "icc", "cohens_kappa", "rob2", "robins_i", "forest_plot",
            "funnel_plot", "p_curve", "sensitivity_analysis", "grade_evidence", "pearson_correlation",
            "correlation_matrix", "linear_regression", "ttest", "anova", "mann_whitney",
            "kruskal_wallis", "power_analysis", "sample_size", "confidence_interval", "descriptive_stats",
            "picos_builder", "search_builder", "extraction_template", "synthesis_matrix", "prospero_formatter",
            "citation_generator", "fdr", "p_value_to_ci",
        ],
    },
    "evidence_sociology": {
        "title": "Социология и социальная политика",
        "title_en": "Sociology and social policy",
        "description": "Обзоры социальных вмешательств и опросных исследований (Campbell-стиль): доли и OR/RR, "
                       "веса и дизайн-эффект опросов, нерандомизированные оценки, GRADE.",
        "description_en": "Campbell-style reviews of social interventions and survey studies: proportions and OR/RR, survey weights and design effect, non-randomized estimates, GRADE.",
        "icon": "flow", "color": "#8fb8e8",
        "modules": [
            "screening_tool", "reference_dedup", "prisma_flow", "inclusion_exclusion", "robins_i",
            "robins_e", "nos_scale", "effect_size", "proportion_meta", "forest_plot",
            "funnel_plot", "sensitivity_analysis", "grade_evidence", "odds_ratio", "relative_risk",
            "chi_square", "fishers_exact", "mantel_haenszel", "linear_regression", "pearson_correlation",
            "icc", "cronbach_alpha", "descriptive_stats", "confidence_interval", "sample_size",
            "power_analysis", "search_builder", "search_translator", "picos_builder", "extraction_template",
            "synthesis_matrix", "citation_generator", "prisma_scr_checklist", "topic_map", "topic_groups",
        ],
    },
    "applied_ai": {
        "title": "Прикладные исследования в области ИИ",
        "title_en": "Applied AI research",
        "description": "Обзоры прикладных ИИ-исследований и бенчмарков: скрининг и scoping-чеклисты, согласие разметки "
                       "(κ, ICC), доверительные интервалы метрик (accuracy/precision/recall/F1), парные сравнения моделей "
                       "(McNemar), мета-анализ производительности, графики и карты тем.",
        "description_en": "Reviews of applied AI studies and benchmarks: screening and scoping checklists, annotation agreement (κ, ICC), confidence intervals for metrics (accuracy/precision/recall/F1), paired model comparisons (McNemar), performance meta-analysis, plots and topic maps.",
        "icon": "calc", "color": "#7fd4c1",
        "modules": [
            "screening_tool", "reference_dedup", "prisma_flow", "prisma_scr_checklist", "search_builder",
            "search_translator", "cohens_kappa", "icc", "descriptive_stats", "confidence_interval",
            "statistical_test_selector", "mcnemar", "ttest", "mann_whitney", "kruskal_wallis",
            "anova", "pearson_correlation", "correlation_matrix", "linear_regression", "effect_size",
            "forest_plot", "funnel_plot", "sensitivity_analysis", "fdr", "p_value",
            "p_value_to_ci", "bayes_factor", "power_analysis", "sample_size", "heatmap",
            "bubble_plot", "dotplot", "topic_map", "topic_groups", "extraction_template",
            "synthesis_matrix", "citation_generator",
        ],
    },
}


def area_ids() -> list[str]:
    return list(AREAS)
