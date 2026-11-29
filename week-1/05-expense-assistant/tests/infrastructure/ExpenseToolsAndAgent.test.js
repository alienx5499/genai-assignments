import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AnswerExpenseQueryUseCase } from "../../src/application/expenses/AnswerExpenseQueryUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";
import { createExpenseLedger } from "../../src/domain/expenses/ExpenseLedger.js";
import { LangChainExpenseAgent } from "../../src/infrastructure/agents/LangChainExpenseAgent.js";
import { createExpenseTools } from "../../src/infrastructure/tools/ExpenseToolsFactory.js";

describe("ExpenseToolsFactory (4 Zod-validated tools)", () => {
  it("invokes all four tools and rejects invalid Zod arguments", async () => {
    const logs = [];
    const ledger = createExpenseLedger();
    const tools = createExpenseTools(ledger, {
      info(msg) {
        logs.push(msg);
      },
    });

    assert.equal(tools.length, 4);
    const [totalTool, categoryTool, breakdownTool, budgetTool] = tools;

    assert.equal(JSON.parse(await totalTool.invoke({})).totalExpenses, 13500);
    assert.equal(JSON.parse(await categoryTool.invoke({ category: "Food" })).totalAmount, 2200);
    assert.equal(JSON.parse(await breakdownTool.invoke({})).highestCategory.category, "shopping");
    assert.equal(
      JSON.parse(await budgetTool.invoke({ proposedAmount: 8000 })).exceedsBudgetBy,
      1500,
    );
    assert.equal(logs.length, 4);

    await assert.rejects(() => categoryTool.invoke({ category: "" }));
    await assert.rejects(() => budgetTool.invoke({ proposedAmount: -100 }));
  });
});

describe("AnswerExpenseQueryUseCase & LangChainExpenseAgent", () => {
  it("skips agent when prompt is invalid and extracts final AI text on success", async () => {
    let calls = 0;
    const useCase = new AnswerExpenseQueryUseCase({
      async answer() {
        calls += 1;
        return "ok";
      },
    });
    await assert.rejects(() => useCase.execute({ prompt: "" }), ValidationError);
    assert.equal(calls, 0);

    const agent = new LangChainExpenseAgent(
      {
        async invoke() {
          return {
            messages: [
              { type: "tool", name: "get_expense_breakdown", content: "{}" },
              { type: "tool", name: "get_budget_status", content: "{}" },
              { type: "ai", content: "Shopping is highest at INR 5,500. INR 6,500 remains." },
            ],
          };
        },
      },
      { info() {} },
    );

    const answer = await agent.answer("Where am I spending the most?");
    assert.equal(answer, "Shopping is highest at INR 5,500. INR 6,500 remains.");

    const failing = new LangChainExpenseAgent(
      {
        async invoke() {
          throw new Error("Model timeout");
        },
      },
      { info() {} },
    );
    await assert.rejects(() => failing.answer("hi"), UpstreamModelError);
  });
});

describe("LangChainExpenseAgent final message extraction", () => {
  const traceAgent = (messages) =>
    new LangChainExpenseAgent(
      {
        async invoke() {
          return { messages };
        },
      },
      { info() {} },
    );

  it("does not fall back to intermediate AI text when the final AI message is empty", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Let me check that.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
      { type: "ai", content: "" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("rejects a trace that ends on a tool message", async () => {
    const agent = traceAgent([
      { type: "ai", content: "Calling a tool.", tool_calls: [{ name: "x", args: {} }] },
      { type: "tool", name: "x", content: "{}" },
    ]);
    await assert.rejects(() => agent.answer("hi"), UpstreamModelError);
  });

  it("joins text blocks of the final AI message", async () => {
    const agent = traceAgent([
      {
        type: "ai",
        content: [
          { type: "text", text: "Part one." },
          { type: "text", text: "Part two." },
        ],
      },
    ]);
    assert.equal(await agent.answer("hi"), "Part one.\nPart two.");
  });
});
