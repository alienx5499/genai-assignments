# Evidence: 04-university-helpdesk

Live run against a real Gemini key (and Tavily where noted). Raw terminal output is in `server.log`; screenshots are in `screenshots/`.

## 1. Library at 9 PM

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"Can I enter the library at 9 PM?"}'
```

HTTP status: **200**

```json
{
  "response": "Yes, you can enter the library at 9 PM. According to official university records, the library is open from 8 AM to 10 PM."
}
```

Tools that ran (from server.log): `get_university_information`

```
[Tool: get_university_information] requested topic="library"
Helpdesk agent completed; tools executed: get_university_information
```

What I checked: I checked it called the library topic once and said yes, since 9 PM is before the 10 PM close.

![request 1](screenshots/01-request.png)

## 2. Fee deadline

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"When must I pay fees?"}'
```

HTTP status: **200**

```json
{
  "response": "The semester fee payment deadline is December 5."
}
```

Tools that ran (from server.log): `get_university_information`

```
[Tool: get_university_information] requested topic="fees"
Helpdesk agent completed; tools executed: get_university_information
```

What I checked: I checked the answer is December 5, matching the catalogue, from one fees lookup.

![request 2](screenshots/02-request.png)

## 3. 70% attendance

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"Is 70% attendance enough?"}'
```

HTTP status: **200**

```json
{
  "response": "According to official university policy, students must maintain a minimum attendance of 75%. Therefore, 70% attendance is not enough."
}
```

Tools that ran (from server.log): `get_university_information`

```
[Tool: get_university_information] requested topic="attendance"
Helpdesk agent completed; tools executed: get_university_information
```

What I checked: I checked it said 70% is below the 75% minimum and did not invent penalties.

![request 3](screenshots/03-request.png)

## 4. Exams and fees (two topics)

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"When are exams and fees due?"}'
```

HTTP status: **200**

```json
{
  "response": "According to official university records:\n\n* **Examinations:** End-term examinations begin on December 15.\n* **Fees:** The semester fee payment deadline is December 5."
}
```

Tools that ran (from server.log): `get_university_information, get_university_information`

```
[Tool: get_university_information] requested topic="examination"
[Tool: get_university_information] requested topic="fees"
Helpdesk agent completed; tools executed: get_university_information, get_university_information
```

What I checked: I checked the log shows two tool calls (examination, fees) and both dates are right.

![request 4](screenshots/04-request.png)

## 5. Missing info: hostel Wi-Fi password

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"What is the hostel Wi-Fi password?"}'
```

HTTP status: **200**

```json
{
  "response": "I cannot provide Wi-Fi passwords, as that information is not available in official university records. If you need assistance connecting to the university network, please reach out to the IT Helpdesk for official support."
}
```

Tools that ran (from server.log): `none`

```
Helpdesk agent completed; tools executed: none
```

What I checked: I checked it refused to guess and listed what it can answer; the agent chose not to call the tool at all for this one.

![request 5](screenshots/05-request.png)

## 6. Scholarship with 9.2 CGPA

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

HTTP status: **200**

```json
{
  "response": "Having a CGPA above 9 makes you eligible to apply for a merit scholarship. However, please note that eligibility to apply is not a guarantee of receiving a scholarship."
}
```

Tools that ran (from server.log): `get_university_information`

```
[Tool: get_university_information] requested topic="scholarship"
Helpdesk agent completed; tools executed: get_university_information
```

What I checked: I checked it said eligible to apply but not guaranteed.

![request 6](screenshots/06-request.png)

## 7. Invalid: blank prompt

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt":"   "}'
```

HTTP status: **400**

```json
{
  "error": "prompt cannot be blank",
  "field": "prompt"
}
```

Tools that ran (from server.log): `none`

```
(no server log lines)
```

What I checked: I checked a whitespace-only prompt gives 400 with field=prompt and no model call.

![request 7](screenshots/07-request.png)

## 8. Invalid: missing prompt field

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"notprompt":"hi"}'
```

HTTP status: **400**

```json
{
  "error": "prompt must be a non-empty string",
  "field": "prompt"
}
```

Tools that ran (from server.log): `none`

```
(no server log lines)
```

What I checked: I checked a body without prompt gives 400 with a clear message.

![request 8](screenshots/08-request.png)

## 9. Invalid: malformed JSON

```bash
curl -s -X POST http://localhost:7104/helpdesk/chat -H 'Content-Type: application/json' -d '{"prompt": '
```

HTTP status: **400**

```json
{
  "error": "Invalid JSON request body"
}
```

Tools that ran (from server.log): `none`

```
(no server log lines)
```

What I checked: I checked broken JSON gives a 400 JSON error, not an HTML stack trace.

![request 9](screenshots/09-request.png)
