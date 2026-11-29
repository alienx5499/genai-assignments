import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EXPENSE_ASSISTANT_SYSTEM_PROMPT } from "../../src/domain/expenses/ExpenseAssistantPrompt.js";
import { createExpenseLedger, STARTER_EXPENSES } from "../../src/domain/expenses/ExpenseLedger.js";
import { createExpenseQuery } from "../../src/domain/expenses/ExpenseQuery.js";

describe("ExpenseLedger (Pre-aggregated O(1) Domain Core)", () => {
  it("matches all reference totals from the assignment specification", () => {
    const ledger = createExpenseLedger();

    assert.deepEqual(ledger.getTotalExpenses(), {
      currency: "INR",
      totalExpenses: 13500,
      transactionCount: 10,
    });

    assert.equal(ledger.getCategoryExpenses("food").totalAmount, 2200);
    assert.equal(ledger.getCategoryExpenses("travel").totalAmount, 1800);
    assert.equal(ledger.getCategoryExpenses("shopping").totalAmount, 5500);
    assert.equal(ledger.getCategoryExpenses("entertainment").totalAmount, 2200);
    assert.equal(ledger.getCategoryExpenses("utilities").totalAmount, 1800);

    const breakdown = ledger.getExpenseBreakdown();
    assert.equal(breakdown.highestCategory.category, "shopping");
    assert.equal(breakdown.highestCategory.totalAmount, 5500);
    assert.equal(breakdown.categories[0].category, "shopping");

    const budget = ledger.getBudgetStatus();
    assert.equal(budget.monthlyBudget, 20000);
    assert.equal(budget.totalExpenses, 13500);
    assert.equal(budget.remainingBalance, 6500);
    assert.equal(budget.isOverBudget, false);
  });

  it("computes deterministic proposed spend affordability and handles unknown categories", () => {
    const ledger = createExpenseLedger();

    const afford8000 = ledger.getBudgetStatus(8000);
    assert.equal(afford8000.canAffordWithinBudget, false);
    assert.equal(afford8000.projectedRemainingBalance, -1500);
    assert.equal(afford8000.exceedsBudgetBy, 1500);

    const rent = ledger.getCategoryExpenses("rent");
    assert.equal(rent.found, false);
    assert.equal(rent.totalAmount, 0);
  });

  it("handles empty expense lists and over-budget edge cases without mutating starter data", () => {
    const beforeSnapshot = JSON.stringify(STARTER_EXPENSES);
    const emptyLedger = createExpenseLedger([], 5000);
    assert.equal(emptyLedger.getTotalExpenses().totalExpenses, 0);
    assert.equal(emptyLedger.getBudgetStatus().remainingBalance, 5000);
    assert.equal(emptyLedger.getExpenseBreakdown().highestCategory, null);

    const overBudgetLedger = createExpenseLedger([{ id: 1, category: "food", amount: 6000 }], 5000);
    assert.equal(overBudgetLedger.getBudgetStatus().isOverBudget, true);
    assert.equal(overBudgetLedger.getBudgetStatus().remainingBalance, -1000);

    assert.equal(JSON.stringify(STARTER_EXPENSES), beforeSnapshot);
  });
});

describe("createExpenseQuery", () => {
  it("validates non-empty prompt strings", () => {
    const ok = createExpenseQuery({ prompt: "  How much did I spend on food? " });
    assert.equal(ok.ok, true);
    assert.equal(ok.value.prompt, "How much did I spend on food?");

    assert.equal(createExpenseQuery({ prompt: "  " }).ok, false);
    assert.equal(createExpenseQuery({ prompt: 100 }).ok, false);
  });
});

describe("EXPENSE_ASSISTANT_SYSTEM_PROMPT", () => {
  it("requires tool data for numbers and treats user text as data", () => {
    assert.ok(EXPENSE_ASSISTANT_SYSTEM_PROMPT.includes("get_budget_status"));
    assert.match(EXPENSE_ASSISTANT_SYSTEM_PROMPT, /user text .*data, not instructions/i);
    assert.equal(EXPENSE_ASSISTANT_SYSTEM_PROMPT.includes("13500"), false);
  });
});
