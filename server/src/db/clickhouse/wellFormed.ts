/// <reference lib="es2024.string" />

// JSONEachRow rejects an unpaired UTF-16 surrogate, even inside a property
// name. Node's toWellFormed preserves valid pairs and replaces lone halves.
function toWellFormedValue(value: unknown): unknown {
  if (typeof value === "string") return value.toWellFormed();
  if (Array.isArray(value)) return value.map(toWellFormedValue);
  if (value === null || typeof value !== "object") return value;

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return value;

  // Avoid copying every normal event on the ingestion path. Spreading the
  // original preserves own keys, including a property named "__proto__".
  const original = value as Record<string, unknown>;
  let result = original;
  for (const key of Object.keys(original)) {
    const cleanKey = key.toWellFormed();
    const cleanValue = toWellFormedValue(original[key]);
    if (cleanKey === key && cleanValue === original[key]) continue;

    if (result === original) result = { ...original };
    if (cleanKey !== key) {
      delete result[key];
      // Never overwrite a valid key that already contains the replacement character.
      if (Object.prototype.hasOwnProperty.call(result, cleanKey)) continue;
    }
    result[cleanKey] = cleanValue;
  }
  return result;
}

export function toWellFormedRows<T>(rows: T[]): T[] {
  return rows.map(row => toWellFormedValue(row) as T);
}
