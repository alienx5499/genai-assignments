/**
 * Authoritative e-commerce customer support policies.
 * Frozen at module load so domain context remains immutable.
 */
export const SUPPORT_POLICIES = Object.freeze([
  "Returns are accepted within seven days of delivery.",
  "Refunds take five to seven business days after approval.",
  "Damaged products are eligible for replacement after verification.",
  "Orders may be cancelled only before shipment.",
]);

/**
 * Pre-formatted policy context block computed once at module load
 * to avoid per-request string joining on the hot path.
 */
export const POLICY_CONTEXT_BLOCK = SUPPORT_POLICIES.map(
  (policy, index) => `${index + 1}. ${policy}`,
).join("\n");
