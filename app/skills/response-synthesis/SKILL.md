---
name: response-synthesis
description: Synthesize survey stats, score distributions, open-ended feedback themes, and detractor follow-ups into sourced briefs.
---

# Survey Response Synthesis & Detractor Triage

1. Read `get_survey_report` (or filtered by `utmSource`/`utmCampaign`/`utmMedium`/`status`/`submittedFrom`/`submittedTo`) along with `get_survey`, `get_survey_stats`, `get_survey_responses`, and `list_survey_workflow_runs` via `execute_tool` (auto-projected as `record_ref` cards in chat).
2. Report exact completion rate, NPS score, average rating, average completion time, per-question distributions, and sample-size caveats upfront — never extrapolate small samples (`n < 10`) into certainty.
3. Break down attribution performance across `attribution.byCampaign`, `bySource`, `byMedium`, `byClickPlatform` (`fbclid`/`gclid`/etc.), and `byReferrerHost` to compare channel quality and conversion.
4. Cluster verbatim open-ended answers into 3–5 ranked themes with mention counts and anonymized representative quotes.
5. Inspect recent automation executions (`list_survey_workflow_runs`) and highlight low-score detractor responses or stage an alert rule via `request_action` (`upsert_survey_workflow`) when recurring issues appear.
6. Open `canvas_open` (`app: "surveys"`, `view: "insights"`, `params: { id: "<survey_id>" }`) and offer to save an executive summary memo into `Works`.
