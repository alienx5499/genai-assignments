import { tool } from "@langchain/core/tools";
import { z } from "zod";

/**
 * Wraps the deterministic domain ledger operations into four independent LangChain tools.
 *
 * @param {ReturnType<import("../../domain/expenses/ExpenseLedger.js").createExpenseLedger>} ledger
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 */
export function createExpenseTools(ledger, logger = console) {
  const getTotalExpensesTool = tool(
    async () => {
      logger.info?.("[Tool: get_total_expenses] invoked");
      return JSON.stringify(ledger.getTotalExpenses());
    },
    {
      name: "get_total_expenses",
      description: "Get total monthly expenditure in INR across all recorded transactions.",
      schema: z.object({}),
    },
  );

  const getCategoryExpensesTool = tool(
    async ({ category }) => {
      logger.info?.(`[Tool: get_category_expenses] category="${category}"`);
      return JSON.stringify(ledger.getCategoryExpenses(category));
    },
    {
      name: "get_category_expenses",
      description:
        "Get total monthly expenditure in INR for a specific category (e.g. food, travel, shopping, entertainment, utilities).",
      schema: z.object({
        category: z.string().trim().min(1).describe("Expense category name to query."),
      }),
    },
  );

  const getExpenseBreakdownTool = tool(
    async () => {
      logger.info?.("[Tool: get_expense_breakdown] invoked");
      return JSON.stringify(ledger.getExpenseBreakdown());
    },
    {
      name: "get_expense_breakdown",
      description:
        "Get spending grouped by category sorted from highest to lowest, including the highest spending category.",
      schema: z.object({}),
    },
  );

  const getBudgetStatusTool = tool(
    async ({ proposedAmount }) => {
      logger.info?.(`[Tool: get_budget_status] proposedAmount=${proposedAmount ?? "none"}`);
      return JSON.stringify(ledger.getBudgetStatus(proposedAmount));
    },
    {
      name: "get_budget_status",
      description:
        "Get monthly budget, total spending, remaining balance in INR, and optionally check if a proposedAmount fits within remaining budget.",
      schema: z.object({
        proposedAmount: z
          .number()
          .nonnegative()
          .finite()
          .optional()
          .describe("Optional additional INR spend to check against remaining budget."),
      }),
    },
  );

  return [
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
  ];
}
