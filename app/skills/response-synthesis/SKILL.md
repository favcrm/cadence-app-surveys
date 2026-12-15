---
name: response-synthesis
description: Synthesize survey stats, score distributions, open-ended feedback themes, and detractor follow-ups into sourced briefs.
---

# Survey Response Synthesis & Detractor Triage

1. Read `get_survey`, `get_survey_stats`, and `get_survey_responses` via `execute_tool` (auto-projected as `record_ref` cards in chat).
2. Report exact completion counts, partial drop-offs, invitation conversion, and sample-size caveats upfront — never extrapolate small samples (`n < 10`) into certainty.
3. Cluster verbatim open-ended answers into 3–5 ranked themes with mention counts and anonymized representative quotes.
4. Highlight low-score detractor responses or configure an alert rule via `request_action` (`upsert_survey_workflow`) when recurring issues appear.
5. Open `canvas_open` (`app: "surveys"`, `view: "insights"`, `params: { id: "<survey_id>" }`) and offer to save an executive summary memo into `Works`.
