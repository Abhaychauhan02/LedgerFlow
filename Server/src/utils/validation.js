export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

export function parsePositiveNumber(value, fieldName) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    throw new ValidationError(`${fieldName} must be greater than zero.`);
  }

  return number;
}

export function parseNonNegativeNumber(value, fieldName) {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    throw new ValidationError(`${fieldName} must be zero or greater.`);
  }

  return number;
}

export function requireText(value, fieldName) {
  const text = String(value ?? "").trim();

  if (!text) {
    throw new ValidationError(`${fieldName} is required.`);
  }

  return text;
}

export function getErrorStatus(error) {
  return error?.statusCode ?? 500;
}
