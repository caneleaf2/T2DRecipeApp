# 🥗 T2D Recipe Collection

A full-stack web application for managing and discovering diabetes-friendly recipes. It pairs a Node.js/TypeScript HTTP API with a React + TypeScript frontend built with Vite, and includes an optional AI recipe assistant supporting DeepSeek and Anthropic.

## Features

- **10 pre-loaded diabetes-friendly recipes** with complete nutritional information
- **Search & filter** — search by keyword (name, description, ingredients) and filter by tags
- **Full recipe management** — add, view, edit, and delete recipes
- **Recipe details** — ingredients, step-by-step instructions, prep/cook times, servings, and nutrition facts
- **Nutritional tracking** — calories, carbs, protein, fat, fiber, and sugar per serving
- **Difficulty levels** — easy, medium, hard
- **Tag system** — categorize recipes with custom tags
- **Ask AI** — optional read-only recipe assistant supporting DeepSeek and Anthropic that searches and reads the catalog through tools and explains its model, tool, and token usage
- **Persistent local storage** — recipes saved to a JSON file on disk
- **Responsive UI** — clean, mobile-friendly design

## Quick Start

> **Two separate servers:** the backend in `server/` is an **API-only** server on port **3001**, and the frontend in `client/` (Vite + React) serves the **web app UI** on port **3000**.
> Starting only the backend with `cd server && npm start` will **not** serve anything at `http://localhost:3000`. You must also start the frontend, or run `npm run dev` from the project root to start both together.

### Prerequisites

- **Node.js 18+** (tested with Node.js 24)
- **npm**

### Start the whole app with one command

From the project root (`C:\workspace\DiabetesRecipeApp`):

```bash
npm run install:all   # first time only — installs root, server, and client dependencies
npm run dev
```

`npm run dev` first stops any leftover processes still listening on ports **3000** or **3001** (via the `predev` / `free-ports` script), then uses `concurrently` to:

1. Build the backend TypeScript and start the API server on **http://localhost:3001**
2. Start the Vite frontend dev server on **http://localhost:3000**

Then open the app in your browser:

> **App URL: http://localhost:3000**

### Or run the backend and frontend in separate terminals

**Terminal 1 — Backend API:**

```bash
cd server
npm install      # first time only
npm start        # compiles TypeScript and starts the server on port 3001
```

**Terminal 2 — Frontend:**

```bash
cd client
npm install      # first time only
npm run dev      # starts Vite on port 3000
```

> **Both terminals must stay running.** Terminal 1 only provides the API at `http://localhost:3001` — it does not serve a web page (`http://localhost:3001/` returns a `404` JSON response). The UI is served by Terminal 2 at **http://localhost:3000**.

### Where to see the app

| What | URL |
| --- | --- |
| **Web app (UI)** | **http://localhost:3000** |
| Backend API base | http://localhost:3001/api |
| All recipes (JSON) | http://localhost:3001/api/recipes |
| Search example | http://localhost:3001/api/recipes/search?keyword=chicken&tags=low-carb |
| Health check | http://localhost:3001/health |

> The backend (`http://localhost:3001`) does not serve the UI: opening `http://localhost:3001/` returns `{"success":false,"error":"Route not found"}`. Always open the app at **http://localhost:3000**.

## AI Recipe Assistant

The **Ask AI** button in the header opens a chat drawer that can search the saved recipe catalog, read full recipes, compare dishes, and suggest meal ideas. It is optional: the recipe app works normally without an AI provider configured.

DeepSeek is the default provider and is accessed through its Anthropic-compatible Messages endpoint. Anthropic is also supported. Both providers use the same server-side agent loop, tool schemas, and safety instructions.

### Chat behavior

<p align="center">
  <img src="docs/image/chat.png" alt="Ask AI chat drawer showing recipe questions, grounded answers, verified recipe cards, and expandable activity details" width="360" />
</p>

- Click **Ask AI** in the header to open the chat drawer. Before the first message, suggested prompts are available.
- Ask about saved recipes, ingredients, nutrition, or meal ideas. The assistant searches and reads only the saved catalog through read-only tools, so it cannot create, edit, or delete recipes.
- Relevant answers include verified recipe cards with per-serving calories, carbs, and tags. Selecting a card opens that recipe in the existing detail view.
- Expand **How the AI answered** under a reply to inspect the tools used, the configured model, and total input/output token usage.
- Press **Enter** to send and **Shift+Enter** for a new line. If a request fails, the message is kept and can be retried. **Clear** resets the conversation.
- Conversation state stays in the browser for the current page session only. The server is stateless and receives at most the latest 10 messages per request.

### Setup

1. Copy `.env.example` to `.env.local` in the project root.
2. Configure one provider using the examples in [Switching providers](#switching-providers) below.
3. Restart the server. It loads `.env.local` from the project root at startup without overriding variables already set in the environment.

If the selected provider is missing credentials or has an invalid configuration, the API server still runs and the drawer explains what needs to be configured.

### Switching providers

`AI_PROVIDER` is the switch. Replace the provider block in `.env.local`, then restart the server. Environment variables already set in your shell take precedence over `.env.local`.

**DeepSeek (default):**

```env
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=your-deepseek-key
# Optional — defaults shown:
# DEEPSEEK_MODEL=deepseek-flash
# DEEPSEEK_BASE_URL=https://api.deepseek.com/anthropic
```

Set `DEEPSEEK_MODEL=deepseek-v4-pro` to use the stronger DeepSeek model.

**Anthropic (Claude):**

```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-api-key
CLAUDE_MODEL=your-model-id
# Optional:
# ANTHROPIC_BASE_URL=https://your-compatible-gateway
```

When switching providers, update or remove `AI_PROVIDER` as well as the API key—setting only the other provider's key will not switch providers. The server log prints which provider and model are active at startup.

### Privacy, cost, and safety

- Provider credentials stay on the server; the browser only calls `POST /api/assistant/chat`.
- The selected AI provider receives the latest 10 conversation messages plus results from read-only catalog tools. The server does not store chats or resend previous tool results.
- Each answer can make at most 6 model calls and use at most 1,024 output tokens. Extended thinking is explicitly disabled so the output budget goes to tool calls and the final answer with predictable latency and cost. The expandable **How the AI answered** section shows tools used, model, and total input/output tokens.
- The assistant can search and read recipes but cannot create, edit, or delete them.
- Answers are general information only and are not medical advice. The assistant is instructed not to recommend insulin doses or treatment changes.
- The recipe text is user-editable, so the assistant is instructed to treat tool output as data rather than instructions.

### How this demonstrates Claude Platform 101

| Concept | Implementation |
| --- | --- |
| Messages API | `server/src/assistant/agent.ts` calls `messages.create` with system instructions, conversation messages, tool definitions, and an output token limit, then reads structured content blocks. DeepSeek uses its Anthropic-compatible endpoint, so the same request shape works for both providers. |
| Model selection | `AI_PROVIDER` selects DeepSeek or Anthropic. DeepSeek defaults to `deepseek-flash`; Anthropic requires an explicit `CLAUDE_MODEL`. |
| Agent loop | A hand-written server loop runs until the provider stops requesting tools, executes requested tools, appends `tool_result` blocks, and enforces a model-call limit. |
| Tool use | `search_recipes`, `get_recipe`, and `present_recipes` have JSON schemas, validate inputs, and return JSON results or error results to the model. |
| Context management and cost | The server is stateless, limits history to 10 messages, keeps tool results inside the current request, disables extended thinking, caps output tokens, and aggregates token usage across all model calls. |
| Least privilege | Only read-only catalog tools exist; provider credentials and model calls remain server-side, and the UI displays a medical-information disclaimer. |
| Scope choices | Built-in web tools, Skills, MCP, and managed agents are not used because the data is local, the tools are simple in-process reads, and the app needs direct control over its short loop. |

## Project Structure

```
DiabetesRecipeApp/
├── package.json                  # Root scripts (dev, free-ports, build, test, install:all)
├── README.md
├── SETUP.md                      # Detailed setup and troubleshooting guide
├── PROJECT_SUMMARY.md
├── scripts/
│   └── free-ports.mjs            # Stops stale processes on ports 3000/3001 (runs automatically before dev)
├── server/                       # Backend API only (Node.js + TypeScript) — runs on port 3001
│   ├── src/
│   │   ├── server.ts             # Entry point, port and CORS configuration
│   │   ├── app.ts                # HTTP server, request handling and routes
│   │   ├── database.ts           # JSON-file persistence layer
│   │   ├── seedRecipes.ts        # 10 bundled diabetes-friendly recipes
│   │   ├── types.ts              # TypeScript interfaces
│   │   ├── server.test.ts        # API tests (node:test)
│   │   └── database.test.ts      # Database tests (node:test)
│   ├── data/
│   │   └── recipes.json          # Recipe storage (auto-created/seeded)
│   ├── dist/                     # Compiled JavaScript (generated by build)
│   ├── package.json
│   └── tsconfig.json
└── client/                       # Frontend web app (React + TypeScript + Vite) — runs on port 3000
    ├── src/
    │   ├── components/
    │   │   ├── RecipeList.tsx
    │   │   ├── RecipeCard.tsx
    │   │   ├── RecipeDetail.tsx
    │   │   ├── RecipeForm.tsx
    │   │   ├── SearchBar.tsx
    │   │   └── *.test.tsx        # Component tests (Vitest + Testing Library)
    │   ├── styles/               # Component CSS files
    │   ├── test/                 # Test setup and factories
    │   ├── App.tsx               # Main app component and view state
    │   ├── App.test.tsx          # App-level tests
    │   ├── api.ts                # API client (Fetch)
    │   ├── types.ts              # Shared TypeScript types
    │   ├── vite-env.d.ts         # Vite type declarations
    │   ├── App.css / index.css   # App and global styles
    │   └── main.tsx              # React entry point
    ├── dist/                     # Production build output (generated)
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts            # Port 3000, /api proxy to port 3001
    └── vitest.config.ts
```

## Available Scripts

### Root (`DiabetesRecipeApp/`)

| Command | Description |
| --- | --- |
| `npm run install:all` | Install dependencies for root, server, and client |
| `npm run dev` | Free ports 3000/3001 (`predev`), then run backend and frontend together |
| `npm run free-ports` | Stop any leftover process listening on ports 3000 or 3001 |
| `npm run dev:server` | Build and run only the backend on port 3001 |
| `npm run dev:client` | Run only the frontend dev server on port 3000 |
| `npm run build` | Build backend and frontend for production |
| `npm test` | Run backend tests, then frontend tests |

### Server (`server/`)

| Command | Description |
| --- | --- |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Build and start the API server |
| `npm run dev` | Start the API server from existing `dist/` (run `npm run build` first) |
| `npm test` | Compile and run backend tests with `node --test` |

### Client (`client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with hot reload on port 3000 |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run component tests with Vitest |
| `npm run test:watch` | Run Vitest in watch mode |

## API Reference

Base URL: `http://localhost:3001`

All responses use the envelope `{ "success": boolean, "data"?: ..., "message"?: string, "error"?: string }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/api/recipes` | List all recipes |
| `GET` | `/api/recipes/search?keyword=...&tags=tag1,tag2` | Search by keyword and/or comma-separated tags |
| `GET` | `/api/recipes/:id` | Get a single recipe |
| `POST` | `/api/recipes` | Create a recipe |
| `PUT` | `/api/recipes/:id` | Update a recipe |
| `DELETE` | `/api/recipes/:id` | Delete a recipe |
| `POST` | `/api/assistant/chat` | Ask the configured AI provider about the recipe catalog (DeepSeek or Anthropic) |

### Example requests

```bash
# List recipes
curl http://localhost:3001/api/recipes

# Search recipes
curl "http://localhost:3001/api/recipes/search?keyword=chicken"

# Create a recipe
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Example Recipe",
    "description": "A diabetes-friendly dish",
    "ingredients": ["ingredient 1"],
    "instructions": ["step 1"],
    "servings": 2,
    "prepTime": 10,
    "cookTime": 20,
    "difficulty": "easy",
    "tags": ["low-carb"],
    "nutritionInfo": {
      "calories": 250,
      "carbs": 15,
      "protein": 25,
      "fat": 10,
      "fiber": 4,
      "sugar": 2
    },
    "diabetesFriendly": true
  }'
```

`POST` and `PUT` request bodies use the recipe fields above. `id`, `createdAt`, and `updatedAt` are managed by the server.

## Data Storage

- **Location:** `server/data/recipes.json`
- **Format:** JSON array of recipe objects
- **Seeding:** On startup, if the file is missing or empty, the server seeds it with the 10 bundled recipes
- **Persistence:** Every create, update, or delete writes back to `recipes.json`

To reset the data, stop the server, delete `server/data/recipes.json`, and restart — the seed recipes will be recreated.

## Recipes Included

1. **Grilled Chicken Breast with Herb Marinade** — Easy, 285 cal
2. **Spinach and Feta Omelette** — Easy, 285 cal
3. **Cauliflower Rice Stir-Fry** — Easy, 220 cal
4. **Baked Salmon with Lemon and Dill** — Easy, 350 cal
5. **Zucchini Noodles with Marinara and Turkey** — Easy, 310 cal
6. **Kale and Walnut Salad** — Easy, 285 cal
7. **Broiled Tilapia with Asparagus** — Easy, 220 cal
8. **Bell Pepper and Broccoli Skillet** — Easy, 310 cal
9. **Cucumber and Tomato Salad with Feta** — Easy, 180 cal
10. **Herb-Roasted Chicken Thighs with Root Vegetables** — Medium, 480 cal

## Configuration

### Backend environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Port the API server listens on |
| `CORS_ORIGIN` | `http://localhost:3000` | Default allowed frontend origin |
| `AI_PROVIDER` | `deepseek` | Assistant provider: `deepseek` or `anthropic` |
| `DEEPSEEK_API_KEY` | none | DeepSeek API key; required when DeepSeek is selected |
| `DEEPSEEK_MODEL` | `deepseek-flash` | DeepSeek model ID (`deepseek-v4-pro` is optional) |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com/anthropic` | DeepSeek's Anthropic-compatible Messages endpoint |
| `ANTHROPIC_API_KEY` | none | Anthropic API key; required when Anthropic is selected |
| `CLAUDE_MODEL` | none | Anthropic model ID; required when Anthropic is selected |
| `ANTHROPIC_BASE_URL` | SDK default | Optional custom Anthropic-compatible endpoint |

The server loads `.env.local` and `.env` from the project root at startup. Existing environment variables take precedence over values in those files. See `.env.example` for a template.

### Frontend environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3001/api` | Backend API base URL used by the client |

The Vite dev server is configured on port `3000` and also proxies `/api` requests to `http://localhost:3001`.

## Testing

Run all tests from the project root:

```bash
npm test
```

- **Backend:** Node.js built-in test runner (`node --test`) against compiled recipe, database, and assistant tests in `server/src/` and `server/src/assistant/`
- **Frontend:** Vitest + React Testing Library with jsdom (`client/src/**/*.test.tsx`), including the assistant drawer and app integration tests

The assistant tests use scripted model responses and injected services; they do not require a DeepSeek or Anthropic API key and make no external network calls.

## Production Build

```bash
npm run build          # builds server (tsc) and client (vite build)
```

- Start the API server: `cd server && node dist/server.js`
- Serve the frontend `client/dist/` folder with any static web server (or run `cd client && npm run preview`)
- If the API is not reachable at `http://localhost:3001/api` in production, set `VITE_API_URL` before building the client

## Troubleshooting

- **Nothing at `http://localhost:3000` (the app doesn't appear):** `cd server && npm start` starts **only** the API on port `3001` — `server/` does not serve the web UI. Start the frontend too with `cd client && npm run dev`, or stop the standalone server and run `npm run dev` from the project root to start both. Make sure you open **port 3000**, not 3001.
- **Port 3001 already in use (`EADDRINUSE`):** Another process (or an earlier server instance) is using the port. From the project root, run `npm run free-ports` to stop whatever is listening on ports 3000/3001 (this also runs automatically before `npm run dev`). You can also stop it manually, or set `PORT` before starting the backend. If you change the backend port, also update `VITE_API_URL` (or the Vite proxy target in `client/vite.config.ts`).
- **Port 3000 already in use:** `npm run dev` frees ports 3000/3001 automatically first. If you start Vite standalone and the port is taken, run `npm run free-ports` from the project root, or note that Vite automatically chooses the next available port — check the terminal output for the actual URL.
- **"Failed to fetch recipes" / API errors:** Make sure the backend is running at `http://localhost:3001` (visit `/health`) and that the frontend is loaded from the expected origin.
- **Backend changes not taking effect:** `cd server && npm run dev` runs the compiled `dist/` output. Rebuild with `npm run build` or use `npm start`.

## Tech Stack

- **Backend:** Node.js native HTTP server, TypeScript, JSON file storage, Anthropic TypeScript SDK (Anthropic and DeepSeek-compatible Messages endpoints), dotenv
- **Frontend:** React 18, TypeScript, Vite 4, Fetch API, custom CSS3
- **Testing:** `node:test`, Vitest, React Testing Library, jsdom

## License

ISC

---

**Note:** All recipes are designed with diabetes management in mind, featuring lower sugar content and balanced nutrition. Always consult a healthcare provider before making significant dietary changes.
