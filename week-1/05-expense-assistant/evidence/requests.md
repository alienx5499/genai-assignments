# Evidence: 05-expense-assistant

Live run against a real Gemini key (and Tavily where noted). Raw terminal output is in `server.log`; screenshots are in `screenshots/`.

## 1. Total spent

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":"How much have I spent?"}'
```

HTTP status: **200**

```json
{
  "response": "You have spent a total of ₹13,500 across 10 transactions this month."
}
```

Tools that ran (from server.log): `get_total_expenses`

```
[Tool: get_total_expenses] invoked
Expense agent completed; tools executed: get_total_expenses
```

What I checked: I checked total 13,500 matches the reference ledger.

![request 1](screenshots/01-request.png)

## 2. Food spending

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":"How much did I spend on food?"}'
```

HTTP status: **200**

```json
{
  "response": "You spent ₹2,200 on food."
}
```

Tools that ran (from server.log): `get_category_expenses`

```
[Tool: get_category_expenses] category="food"
Expense agent completed; tools executed: get_category_expenses
```

What I checked: I checked food 2,200 matches the reference table.

![request 2](screenshots/02-request.png)

## 3. Highest category and budget left

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

HTTP status: **200**

```json
{
  "response": "You are currently spending the most money on **shopping**, with a total of ₹5,500. \n\nRegarding your budget, your total monthly budget is ₹20,000, your total expenses are ₹13,500, and you have **₹6,500** of remaining budget left."
}
```

Tools that ran (from server.log): `get_expense_breakdown, get_budget_status`

```
[Tool: get_expense_breakdown] invoked
[Tool: get_budget_status] proposedAmount=none
Expense agent completed; tools executed: get_expense_breakdown, get_budget_status
```

What I checked: I checked Shopping 5,500, total 13,500 and remaining 6,500, from two tool calls.

![request 3](screenshots/03-request.png)

## 4. Over-budget: spend another INR 8,000

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":"Can I spend another INR 8,000?"}'
```

HTTP status: **200**

```json
{
  "response": "No, you cannot afford an additional expense of INR 8,000 within your current monthly budget. \n\nYour monthly budget is INR 20,000 and you have already spent INR 13,500, leaving you with a remaining balance of INR 6,500. Spending an extra INR 8,000 would exceed your remaining budget by INR 1,500, resulting in a projected negative balance of -1,500 INR."
}
```

Tools that ran (from server.log): `get_budget_status`

```
[Tool: get_budget_status] proposedAmount=8000
Expense agent completed; tools executed: get_budget_status
```

What I checked: I checked proposedAmount=8000 reached the tool and the answer says over by 1,500.

![request 4](screenshots/04-request.png)

## 5. Unknown category: rent

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":"How much did I spend on rent?"}'
```

HTTP status: **200**

```json
{
  "response": "There are no recorded expenses for rent."
}
```

Tools that ran (from server.log): `get_category_expenses`

```
[Tool: get_category_expenses] category="rent"
Expense agent completed; tools executed: get_category_expenses
```

What I checked: I checked an unknown category returns a not-found answer instead of an invented amount.

![request 5](screenshots/05-request.png)

## 6. Invalid: empty prompt

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":""}'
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

What I checked: I checked an empty prompt gives 400 with no model call.

![request 6](screenshots/06-request.png)

## 7. Invalid: non-string prompt

```bash
curl -s -X POST http://localhost:7105/expenses/chat -H 'Content-Type: application/json' -d '{"prompt":123}'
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

What I checked: I checked a numeric prompt gives 400.

![request 7](screenshots/07-request.png)
