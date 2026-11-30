/**
 * Base error for typed domain and application failures.
 */
export class ApplicationError extends Error {
  /**
   * @param {string} message - Human-readable diagnostic message.
   * @param {string} code - Machine-readable error code.
   */
  constructor(message, code) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
  }
}

/**
 * Raised when client input violates domain validation invariants.
 */
export class ValidationError extends ApplicationError {
  /**
   * @param {string} message - Description of the invalid input.
   * @param {string} [field] - Optional field name that failed validation.
   */
  constructor(message, field = undefined) {
    super(message, "VALIDATION_ERROR");
    this.field = field;
  }
}

/**
 * Raised when the upstream AI/search provider fails or returns an unusable response.
 */
export class UpstreamModelError extends ApplicationError {
  /**
   * @param {string} message - Safe summary of the upstream failure.
   * @param {unknown} [cause] - Underlying error for server-side diagnostics.
   */
  constructor(message, cause = undefined) {
    super(message, "UPSTREAM_MODEL_ERROR");
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

/**
 * Raised when required runtime configuration is missing or invalid.
 */
export class ConfigurationError extends ApplicationError {
  /**
   * @param {string} message - Configuration error description.
   */
  constructor(message) {
    super(message, "CONFIGURATION_ERROR");
  }
}
