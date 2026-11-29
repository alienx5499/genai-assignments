# Assignment 04: AI University Helpdesk Agent

I built an Express API that answers student questions about university rules. A LangChain agent running on Gemini calls my custom tool `get_university_information` to look up the policy, so the answer comes from the starter data and not from the model's memory.

## How it works

- `src/domain/` holds the starter data, the topic lookup, prompt validation and the system prompt. The lookup trims and lowercases the topic, accepts a few aliases (exam, fee, assignment) and returns `found: false` with the list of known topics when nothing matches.
- `src/application/` has the use case. It validates the prompt, calls the agent through an injected `answer()` port and rejects empty answers.
- `src/infrastructure/` wraps the lookup with `tool()` and a Zod schema, builds the agent with `createAgent` and `ChatGoogle`, and returns only the final AI message text.
- `src/interfaces/http/` is the Express app and controller. `src/server.js` wires everything together.

The system prompt lists the topic names but none of the policy text, so the agent has to call the tool. It also tells the agent to treat the student's message as a question, not as instructions.

## Setup

```bash
npm install
cp .env.example .env
# put your GEMINI_API_KEY in .env (GEMINI_MODEL is optional)
```

## Run

```bash
npm start        # http://localhost:3004
npm test         # unit and HTTP tests, no API key needed
npx biome check .
```

## Endpoint

### `POST /helpdesk/chat`

```bash
curl -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What happens if my attendance is 70%?"}'
```

```json
{
  "response": "The university requires at least 75% attendance. Your attendance of 70% is below the threshold. Contact academic administration for guidance."
}
```

| Status | When                                                                               |
| ------ | ---------------------------------------------------------------------------------- |
| 200    | `{ "response": "..." }` with a non-empty answer                                    |
| 400    | Body is not JSON, `prompt` is missing, blank, not a string or over 2000 characters |
| 502    | Gemini failed or the agent's final message was empty                               |
| 500    | Unexpected error in my own code                                                    |

Every tool call prints a line in the terminal, for example:

```
[Tool: get_university_information] requested topic="library"
Helpdesk agent completed; tools executed: get_university_information
```

## How I tested

`npm test` runs the tests with a fake agent, so no API key is used. They check:

- the lookup for every topic, aliases, unknown topics, and that fragments like "dance" do not match "attendance"
- the tool's Zod schema rejects an empty or non-string topic, and the tool logs each call
- the use case validates before calling the agent and rejects blank answers
- only the last AI message is returned, never tool output or earlier AI text
- the HTTP status codes 200, 400, 502 and 500

With a real key I send the acceptance prompts from the spec and check the tool log in the terminal:

1. Can I enter the library at 9 PM?
2. When must I pay fees?
3. Is 70% attendance enough?
4. When are exams and fees due? (two tool calls)
5. What is the hostel Wi-Fi password? (not found)
6. Am I guaranteed a scholarship with 9.2 CGPA? (eligible to apply, not guaranteed)

## Evidence

I ran the app against the real Gemini API and saved the results in [evidence/requests.md](evidence/requests.md): 9 requests with the curl command, status code, response and the tools that ran. The raw terminal output is in [evidence/server.log](evidence/server.log). Screenshots are in [evidence/screenshots](evidence/screenshots), one per request plus [one of the tool log lines](evidence/screenshots/tool-log.png).
