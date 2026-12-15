# Workflow: Research → Bilingual Survey → Response Synthesis

Use this workflow when an owner asks for customer validation, pricing research, post-booking CSAT, or feedback analysis.

## Stages

1. **Desk Research (Read-only)**
   - Gather market benchmarks, competitor offers, and workspace context (tiers, services, past surveys).
2. **Draft Questionnaire (`draft` only)**
   - Design 5–8 neutral questions (`EN` and/or `zh-HK`) with conditional follow-up blocks (`visibilityCondition`).
   - Stage `create_survey` via `request_action` with `status: "draft"` so the owner reviews the Approval Action Card.
   - Open `canvas_open { app: "surveys", view: "survey", params: { id } }`.
3. **Distribution & Alert Setup**
   - Only after the owner approves publishing (`update_survey` -> `published`), stage tracked invitations (`create_survey_invitation`) or low-score alert workflows (`upsert_survey_workflow`).
4. **Synthesis & Follow-Up**
   - Summarize stats (`get_survey_stats`) and verbatim themes (`get_survey_responses`).
   - Draft calm follow-ups or export an executive brief to `Works`.
