---
name: survey-distribution
description: Create token-tracked survey invitations linked to FavCRM contacts without unapproved bulk messaging.
---

# Tracked Survey Distribution

1. Inspect the survey via `get_survey` (`execute_tool`) and verify `status === "published"` before generating customer invitations.
2. Check existing recipients with `list_survey_invitations` (`execute_tool`) to avoid duplicate invitations for the same contact.
3. Stage `create_survey_invitation` via `request_action` with `surveyId`, contact/recipient details, and intended `channel` (`whatsapp`, `email`, or `link`) so the owner approves token creation on the Action Card.
4. Creating a FavCRM invitation generates a tracked token URL only; never trigger outbound WhatsApp/Email blasts without separate owner sign-off.
5. Call `canvas_open` with `app: "surveys"`, `view: "invitations"`, `params: { id: "<survey_id>" }` when reviewing invitation history.
