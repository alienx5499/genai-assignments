# Assignment 03: AI Career Research Assistant

I built an Express API that looks up current job requirements for a role and location, compares them with a student's skills and returns a learning plan. It uses a LangChain `createAgent()` agent with a Gemini model (`ChatGoogle`) and the Tavily search tool.

The reply covers six sections: market requirements from search, existing strengths, skill gaps and priorities, a week by week roadmap (four weeks by default), project ideas and the source URLs that search actually returned.

## How it is organised

- `src/domain/career/`: profile validation and the agent prompts. Plain JavaScript with no LangChain imports.
- `src/application/career/AnalyzeCareerUseCase.js`: validates the profile, builds the user message, runs the agent and rejects empty output.
- `src/infrastructure/`: reads config from env, builds the agent once at startup and reads the final answer from the agent's messages. Only the last AI message is returned. Tool calls and raw search results stay on the server, and the names of the tools that ran are logged to the terminal.
- `src/interfaces/http/`: the Express app and controller. They only map results to HTTP status codes.
- `src/server.js`: wires everything together.

The system prompt tells the agent to search before it makes market claims, to never invent jobs, numbers or links, and to say so when search finds little or fails. The student's profile goes inside `<candidate_profile>` tags, and both the profile and the search results are treated as data, not instructions.

## Setup

```bash
npm install
cp .env.example .env
```

Then put your keys in `.env`:

```
GEMINI_API_KEY=your_key
TAVILY_API_KEY=your_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

`GEMINI_TEMPERATURE`, `GEMINI_MAX_OUTPUT_TOKENS`, `TAVILY_MAX_RESULTS` (default 5) and `PORT` (default 3003) are optional.

## Run

```bash
npm start        # starts on http://localhost:3003
npm run dev      # restarts on file changes
npm test         # runs the test suite
npx biome check .
```

## Endpoint

### POST /career/analyze

```bash
curl -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

Response (200):

```json
{
  "response": "1. Current Market Requirements\n...\n6. Relevant Source URLs\nhttps://..."
}
```

`currentSkills` must be an array of strings. An empty array is fine and means the student is starting out. Bonus: send `weeksAvailable` (a whole number from 1 to 52) to change the roadmap length.

| Status | When                                                                                                                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 200    | `{ "response": "<report text>" }`                                                                                                                                                                          |
| 400    | `targetRole`, `experienceLevel` or `location` is missing or blank, `currentSkills` is not an array of non-blank strings, `weeksAvailable` is out of range, or the JSON is broken. The agent is not called. |
| 502    | Gemini or Tavily failed, or the agent's final message was empty.                                                                                                                                           |
| 500    | Any other unexpected server error.                                                                                                                                                                         |

If Tavily returns an error or no results, the agent gets that as the tool result and is told to say the evidence is missing instead of guessing.

`GET /health` returns `{ "status": "ok" }`.

## How I tested

I wrote tests with `node:test` and replaced the agent with a fake, so they run without API keys:

- Domain tests for profile validation (empty skills allowed, non-array or non-string skills rejected, duplicate skills removed, `weeksAvailable` range) and for the prompts (search rule, no-fabrication rule, all six sections, profile text kept inside `<candidate_profile>`).
- Use case tests: invalid input never reaches the agent, and a blank result becomes an error.
- Adapter tests with real LangChain message objects: only the final AI message is returned, an empty final message is never replaced by an earlier one, tool names are logged, and agent errors are wrapped.
- HTTP tests for backend, frontend and AI engineer profiles in different locations, missing role (400), upstream failure (502) and unexpected errors (500).

To check it against the real services, start the server with both keys in `.env`, send a few profiles, watch the terminal for the `tools executed: tavily_search` log and open some of the returned links.

## Evidence

I ran the real server against Gemini and Tavily on port 7103 and sent six requests: frontend, backend, AI engineer with no skills and a Germany plus `weeksAvailable` run (all 200), plus a missing `targetRole` and a non-array `currentSkills` (both 400). The curl commands, responses and my notes are in [evidence/requests.md](evidence/requests.md). [evidence/server.log](evidence/server.log) shows a `tools executed: tavily_search` line for every successful request, and the screenshots, including one of that log, are in [evidence/screenshots/](evidence/screenshots/).
