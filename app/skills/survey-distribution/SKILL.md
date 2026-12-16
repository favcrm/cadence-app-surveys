---
name: survey-distribution
description: Create token-tracked survey invitations linked to FavCRM contacts without unapproved bulk messaging.
---

# Tracked Survey Distribution

1. Inspect the survey via `get_survey` (`execute_tool`) and verify `status === "published"` and its hosted `publicUrl` before generating customer invitations.
2. Check existing recipients with `list_survey_invitations` (`execute_tool`) to avoid duplicate invitations for the same contact.
3. Stage `create_survey_invitation` via `request_action` with `surveyId`, contact/recipient details, intended `channel` (`whatsapp`, `email`, or `link`), and optional attribution parameters (`utmSource`, `utmMedium`, `utmCampaign`, `utmContent`, `utmTerm`). Once the owner clicks Approve on the Action Card, FavCRM executes immediately and returns a ready-to-share `inviteUrl` with the token and UTM parameters attached.
4. For broad channel campaigns (`instagram`, `meta`, `email`, `qr`), append consistent `utm_source`, `utm_medium`, `utm_campaign`, and `utm_content` tags to `publicUrl` rather than triggering unapproved outbound bulk blasts.
5. Call `canvas_open` with `app: "surveys"`, `view: "invitations"`, `params: { id: "<survey_id>" }` when reviewing invitation history.
