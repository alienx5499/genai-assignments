export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const ValidationError = class extends AppError { constructor(m) { super(400, m); } };
export const NotFoundError = class extends AppError { constructor(m) { super(404, m); } };
export const ConflictError = class extends AppError { constructor(m) { super(409, m); } };
export const UpstreamError = class extends AppError { constructor(m) { super(502, m); } };
