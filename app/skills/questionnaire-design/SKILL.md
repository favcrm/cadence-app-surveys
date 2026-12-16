---
name: questionnaire-design
description: Run market/desk research first, design bias-free EN + zh-HK questionnaires with conditional branching, and save as draft pending owner sign-off.
---

# Questionnaire Design & Market Research

1. **Clarify the decision goal:** State the 1–3 business decisions this survey must inform before writing questions.
2. **Desk research first (when pricing/positioning is involved):** Use web research and read existing FavCRM offerings (`list_surveys`, tiers/services/events where authorized) to anchor realistic price points and competitor benchmarks.
3. **Draft 5–8 focused blocks:** Keep completion under 2 minutes. Avoid leading, loaded, or double-barreled questions; include balanced/neutral options on scale/choice questions; add `visibilityCondition` follow-up probes for low ratings or price objections. Support clean English and natural Hong Kong Traditional Chinese (`zh-HK`).
4. **Save strictly as `draft` via `request_action`:** Stage `create_survey` or `update_survey` with `status: "draft"` (never `published` without explicit owner confirmation). When approved in Cadence, FavCRM executes draft creation/updates immediately and returns `publicUrl` for hosted preview.
5. **Open in Chat Canvas:** After staging/creating the draft, call `canvas_open` with `app: "surveys"`, `view: "survey"`, `params: { id: "<survey_id>" }` so the owner reviews the question blocks and UTM link builder side-by-side.
