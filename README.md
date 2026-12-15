# Surveys & Forms — Powered by FavCRM

A Cadence app for customer research, questionnaire design, tracked invitations, response insights, and low-score automation workflows, backed by FavCRM's public OAuth 2.1 MCP server (`https://api.favcrm.io/mcp/oauth`).

## Local Development

```bash
bun install
bun run typecheck
bun run build
bun run verify
bun run package
bun test
bun run dev
```

## Chat Canvas & Action Card Surfaces

- **Views (`screens.json`):** `survey` (`id`), `insights` (`id`), `invitations` (`id`), `automations` (`id`)
- **Action Cards (`custom_mcp`):** Staged mutations via `request_action` (`create_survey`, `update_survey`, `archive_survey`, `create_survey_invitation`, `upsert_survey_workflow`)
- **Record Cards:** Auto-projected via `execute_tool` (`list_surveys`, `get_survey`, `get_survey_stats`, `get_survey_responses`, `list_survey_invitations`, `list_survey_workflows`)
