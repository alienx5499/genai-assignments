const CURRENCY_CODE = "INR";
const DEFAULT_MONTHLY_BUDGET = 20000;

/**
 * Simulated monthly expense records in INR.
 */
export const STARTER_EXPENSES = Object.freeze([
  Object.freeze({ id: 1, category: "food", amount: 450 }),
  Object.freeze({ id: 2, category: "travel", amount: 1200 }),
  Object.freeze({ id: 3, category: "shopping", amount: 2500 }),
  Object.freeze({ id: 4, category: "food", amount: 800 }),
  Object.freeze({ id: 5, category: "entertainment", amount: 1500 }),
  Object.freeze({ id: 6, category: "travel", amount: 600 }),
  Object.freeze({ id: 7, category: "food", amount: 950 }),
  Object.freeze({ id: 8, category: "shopping", amount: 3000 }),
  Object.freeze({ id: 9, category: "utilities", amount: 1800 }),
  Object.freeze({ id: 10, category: "entertainment", amount: 700 }),
]);

/**
 * Pre-aggregates expense totals and category summaries in a single O(n) pass
 * so every query runs in O(1) without repeated array scans.
 *
 * @param {readonly Array<{ id: number, category: string, amount: number }>} [expenses=STARTER_EXPENSES]
 * @param {number} [monthlyBudget=DEFAULT_MONTHLY_BUDGET]
 */
export function createExpenseLedger(
  expenses = STARTER_EXPENSES,
  monthlyBudget = DEFAULT_MONTHLY_BUDGET,
) {
  let totalExpenses = 0;
  const categoryStats = new Map();

  for (const expense of expenses) {
    const categoryKey = expense.category.trim().toLowerCase();
    totalExpenses += expense.amount;

    const current = categoryStats.get(categoryKey);
    if (current) {
      current.totalAmount += expense.amount;
      current.transactionCount += 1;
    } else {
      categoryStats.set(categoryKey, {
        category: categoryKey,
        totalAmount: expense.amount,
        transactionCount: 1,
      });
    }
  }

  const frozenCategoryIndex = new Map();
  for (const [key, value] of categoryStats.entries()) {
    frozenCategoryIndex.set(key, Object.freeze({ ...value }));
  }

  const breakdown = Object.freeze(
    Array.from(frozenCategoryIndex.values()).sort((a, b) => b.totalAmount - a.totalAmount),
  );
  const highestCategory = breakdown.length > 0 ? breakdown[0] : null;
  const remainingBalance = monthlyBudget - totalExpenses;

  /**
   * Returns deterministic total spending in O(1).
   */
  function getTotalExpenses() {
    return Object.freeze({
      currency: CURRENCY_CODE,
      totalExpenses,
      transactionCount: expenses.length,
    });
  }

  /**
   * Returns spending for a single category in O(1) via pre-indexed Map lookup.
   *
   * @param {string} rawCategory
   */
  function getCategoryExpenses(rawCategory) {
    const normalized = typeof rawCategory === "string" ? rawCategory.trim().toLowerCase() : "";
    if (!normalized) {
      return Object.freeze({
        found: false,
        category: "",
        currency: CURRENCY_CODE,
        totalAmount: 0,
        message: "Category must be a non-empty string.",
      });
    }

    const match = frozenCategoryIndex.get(normalized);
    if (!match) {
      return Object.freeze({
        found: false,
        category: normalized,
        currency: CURRENCY_CODE,
        totalAmount: 0,
        availableCategories: breakdown.map((entry) => entry.category),
        message: `No recorded expenses found for category "${normalized}".`,
      });
    }

    return Object.freeze({
      found: true,
      currency: CURRENCY_CODE,
      category: match.category,
      totalAmount: match.totalAmount,
      transactionCount: match.transactionCount,
    });
  }

  /**
   * Returns precomputed spending grouped by category (descending) in O(1).
   */
  function getExpenseBreakdown() {
    return Object.freeze({
      currency: CURRENCY_CODE,
      totalExpenses,
      highestCategory,
      categories: breakdown,
    });
  }

  /**
   * Returns budget status and deterministic affordability check for optional proposedAmount in O(1).
   *
   * @param {number} [proposedAmount]
   */
  function getBudgetStatus(proposedAmount = undefined) {
    const baseStatus = {
      currency: CURRENCY_CODE,
      monthlyBudget,
      totalExpenses,
      remainingBalance,
      isOverBudget: remainingBalance < 0,
    };

    if (proposedAmount === undefined) {
      return Object.freeze(baseStatus);
    }

    const projectedRemaining = remainingBalance - proposedAmount;
    const exceedsBy = projectedRemaining < 0 ? Math.abs(projectedRemaining) : 0;

    return Object.freeze({
      ...baseStatus,
      proposedAmount,
      canAffordWithinBudget: projectedRemaining >= 0,
      projectedRemainingBalance: projectedRemaining,
      exceedsBudgetBy: exceedsBy,
    });
  }

  return Object.freeze({
    getTotalExpenses,
    getCategoryExpenses,
    getExpenseBreakdown,
    getBudgetStatus,
  });
}
