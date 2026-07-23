const MISSING_TABLE_PATTERNS = [
  /could not find the table/i,
  /schema cache/i,
  /relation .* does not exist/i,
];

export function isMissingTableError(error) {
  const message = [
    error?.message,
    error?.details,
    error?.hint,
  ]
    .filter(Boolean)
    .join(" ");

  return MISSING_TABLE_PATTERNS.some((pattern) => pattern.test(message));
}

