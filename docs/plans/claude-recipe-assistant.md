# AI Recipe Assistant — Implementation Plan

Status: Implemented — multi-provider AI (DeepSeek default, Anthropic optional); live provider check pending credentials
Created: 2026-12-15
Last updated: 2026-12-15

This is the living plan for adding a read-only, AI-powered recipe assistant to T2DRecipeApp. Update the checkboxes and add dated entries to the change log as work progresses. This document is the source of truth for scope and implementation status.

## Summary

Add a read-only "Ask AI" drawer to the existing app. A server-side agent uses the Anthropic Messages API format, a configurable provider and model, and catalog tools to answer recipe questions, compare dishes, and suggest meal ideas. DeepSeek is the default provider through its Anthropic-compatible endpoint; Anthropic remains available by configuration. Each answer includes verified recipe cards and an expandable activity summary.

## Design decisions

- AI calls run only on the server. The browser never receives provider credentials or calls an AI provider directly.
- The agent uses the Messages API with a visible, hand-written loop rather than a framework, so tool execution and stopping conditions stay explicit and testable.
- One agent loop and one tool schema serve both providers because DeepSeek exposes an Anthropic-compatible Messages endpoint.
- Only read-only tools are provided: `search_recipes`, `get_recipe`, and `present_recipes`.
- Tool results are active only within the current request. Conversations are stateless on the server, and the client sends at most the latest 10 messages, beginning and ending with a user message.
- The provider is configured with `AI_PROVIDER` (default `deepseek`, optional `anthropic`). Model and endpoint values come from provider-specific environment variables; no Anthropic model ID is hard-coded.
- Extended thinking is explicitly disabled so the 1,024-token output budget goes to tool calls and the final answer with predictable latency and cost.
- The assistant is informational only and must not provide medical advice or insulin guidance.

## Public API

`POST /api/assistant/chat`

Request:

```json
{
  "messages": [
    { "role": "user", "content": "What can I make with chicken?" }
  ]
}
```

- At most 10 messages.
- Each message content is non-empty and at most 2,000 characters.
- Total message content is at most 12,000 characters.
- The first and final messages must have role `user`.
- Request bodies are limited to 64 KiB (`413` when exceeded).

Success response data:

```ts
interface AssistantReply {
  reply: string;
  recipes: Array<{
    id: string;
    name: string;
    description: string;
    tags: string[];
    difficulty: 'easy' | 'medium' | 'hard';
    nutritionInfo: Recipe['nutritionInfo'];
  }>;
  activity: {
    tools: Array<{ name: string; calls: number }>;
    inputTokens: number;
    outputTokens: number;
  };
  model: string;
}
```

Errors use the existing `{ success: false, error: string }` envelope:

- `400` invalid request
- `413` request body exceeds 64 KiB
- `429` selected AI provider rate limit
- `502` upstream AI failure or unfinished agent run
- `503` selected AI provider is not configured or unavailable

## Implementation checklist

- [x] Create the living plan document at `docs/plans/claude-recipe-assistant.md`
- [x] Add `@anthropic-ai/sdk` and `dotenv` to the server
- [x] Load root `.env.local` without overriding existing environment variables
- [x] Require provider credentials (DeepSeek by default, or Anthropic when selected), while keeping the rest of the server functional when they are absent
- [x] Define the system prompt and safety constraints
- [x] Implement `search_recipes`, `get_recipe`, and `present_recipes` with input validation and catalog checks
- [x] Implement the bounded manual agent loop with tool execution, step/output caps, usage aggregation, and error handling
- [x] Add `POST /api/assistant/chat` with request validation and status-code mapping
- [x] Add the client API types and `askAssistant` request function
- [x] Build the responsive "Ask AI" drawer with suggested prompts, conversation state, loading/retry states, and a disclaimer
- [x] Render verified recipe cards that open the existing recipe detail view
- [x] Render the expandable activity summary with tools used and token usage
- [x] Send only the latest 10 messages and prevent concurrent sends
- [x] Add `.env.example`
- [x] Update the README with setup, usage, privacy/cost notes, and the Messages API / Claude Platform 101 mapping
- [x] Add server agent, tool, and route tests
- [x] Add client tests for the assistant UI and request history
- [x] Run `npm test` and `npm run build`
- [ ] Perform the manual verification checklist (live AI provider checks pending credentials)
- [x] Record implementation notes in the change log; mark complete after live verification

## Test plan

- Scripted-model tests cover direct answers, search/read/present tool round trips, parallel calls, invalid inputs, unknown tools, tool failures, step limits, refusals, and truncated responses.
- Tool and route tests cover search semantics, recipe validation, request limits, configuration errors, response shape, and upstream error mapping.
- Client tests cover opening the drawer, sending, disabled loading state, answers/cards/activity, opening recipes, retrying failures, clearing history, and sending only the latest 10 messages.
- Run `npm test` and `npm run build`.

### Manual verification

The first three checks require configured DeepSeek or Anthropic credentials in `.env.local`.

- [ ] A catalog question uses tools and cites matching recipes.
- [ ] A general greeting does not call tools unnecessarily.
- [ ] A medical question receives a cautious response and does not give insulin guidance.
- [x] Recipe data is unchanged after conversations (read-only tools only; `server/data/recipes.json` unchanged).
- [x] The app remains usable when AI provider configuration is absent, with a clear setup message in the drawer (server returns `503` and the drawer renders the error; recipe routes remain available).

## Assumptions and defaults

- The feature is read-only; the AI assistant cannot create, edit, or delete recipes.
- This is a local, single-user app with no authentication.
- Responses use one JSON reply; there is no token streaming or server-side conversation storage.
- Chat state stays in memory for the current page session and is not persisted across reloads.
- Model inputs are capped at 6 model calls and 1,024 output tokens per response.

## Revision — Multi-provider AI and Ask AI branding (2026-12-15)

Goal: use a DeepSeek API key by default without discarding the existing Anthropic path.

### Configuration decisions

| Setting | Default | Purpose |
| --- | --- | --- |
| `AI_PROVIDER` | `deepseek` | Selects `deepseek` or `anthropic`; any other value is a configuration error |
| `DEEPSEEK_API_KEY` | none | Required when DeepSeek is selected |
| `DEEPSEEK_MODEL` | `deepseek-flash` | DeepSeek model ID; `deepseek-v4-pro` is an optional upgrade |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com/anthropic` | DeepSeek's Anthropic-compatible Messages endpoint |
| `ANTHROPIC_API_KEY` | none | Required when Anthropic is selected |
| `CLAUDE_MODEL` | none | Required Anthropic model ID; no default is baked into the app |
| `ANTHROPIC_BASE_URL` | SDK default | Optional custom Anthropic-compatible endpoint |

### Revision checklist

- [x] Record this multi-provider revision in the plan document
- [x] Resolve provider, key, model, and base URL through a provider-aware server configuration
- [x] Point the existing Anthropic SDK client at DeepSeek's compatible endpoint when selected
- [x] Disable extended thinking explicitly for predictable response budget and latency
- [x] Rename interface copy from "Ask Claude" to "Ask AI" and make error/loading text provider-neutral
- [x] Keep the chat API response contract unchanged; report the configured model in `activity`
- [x] Update `.env.example` and README for both providers, including DeepSeek defaults
- [x] Add provider configuration tests and update server/client tests
- [x] Run `npm test`, `npm run build`, and update this document with results

Review fixes: Enter no longer submits during IME composition; the Ask AI drawer traps Tab focus and restores composer focus after loading; tool-use responses without tool calls fail with a controlled `502`; and copied `.env.example` placeholder credentials are treated as not configured. Verification after fixes: `npm test` passes with 69 server tests and 29 client tests; `npm run build` and the client TypeScript check pass. The provider-wiring test confirms the real Anthropic SDK sends requests to the configured DeepSeek-compatible base URL with the DeepSeek key, `deepseek-flash`, and `thinking: { type: "disabled" }`. Server startup was checked both unconfigured and with DeepSeek settings. A live DeepSeek response remains pending a real `DEEPSEEK_API_KEY` in `.env.local`.

## Change log

- 2026-12-15 — Initial plan created and implementation started.
- 2026-12-15 — Implemented the server agent, read-only catalog tools, `POST /api/assistant/chat`, environment loading, the Ask Claude drawer, recipe cards, activity details, documentation, and tests. Added a first-message-must-be-user rule so a sliding 10-message window stays valid for the Messages API. `npm test` passes (57 server tests, 27 client tests) and `npm run build` succeeds. Live Claude verification remains pending because `.env.local` has no API key or model ID.
- 2026-12-15 — Completed the multi-provider revision: DeepSeek is the default provider through `https://api.deepseek.com/anthropic` with `deepseek-flash`, Anthropic remains available with `AI_PROVIDER=anthropic`, extended thinking is disabled, the interface is rebranded to Ask AI, and provider-neutral errors and documentation are in place. `npm test` passes (66 server tests, 27 client tests), the build and client type-check pass, and SDK wiring to the DeepSeek-compatible endpoint is covered by tests. Live provider verification remains pending a real API key.
- 2026-12-16 — Added the Ask AI screenshot and Chat behavior section to the README. Applied code review fixes for IME-safe Enter handling, drawer focus trapping/restoration, empty tool-use responses, and placeholder credential detection. `npm test` passes (69 server tests, 29 client tests); build and client type-check pass.
