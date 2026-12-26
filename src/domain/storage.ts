import { ROUNDING_UNITS, defaultInputs, type CalcInputs } from './types';

/**
 * 割り勘の入力を localStorage に保存する（spec.md「保存仕様」参照）。
 * 計算結果は保存しない。
 */
export const INPUTS_KEY = 'bill-splitter-inputs';
export const SCHEMA_VERSION = 1;

const DIGITS_PATTERN = /^\d+$/;

function normalizeInputs(value: unknown): CalcInputs {
  const fallback = defaultInputs();
  if (typeof value !== 'object' || value === null) return fallback;
  const record = value as Record<string, unknown>;
  return {
    total:
      typeof record.total === 'string' && DIGITS_PATTERN.test(record.total)
        ? record.total
        : fallback.total,
    people:
      typeof record.people === 'string' && DIGITS_PATTERN.test(record.people)
        ? record.people
        : fallback.people,
    unit:
      typeof record.unit === 'string' &&
      (ROUNDING_UNITS as readonly number[]).includes(Number(record.unit))
        ? record.unit
        : fallback.unit,
  };
}

export function loadInputs(): CalcInputs {
  try {
    const raw = localStorage.getItem(INPUTS_KEY);
    if (!raw) return defaultInputs();
    const parsed = JSON.parse(raw) as { version?: unknown; inputs?: unknown };
    if (parsed.version !== SCHEMA_VERSION) return defaultInputs();
    return normalizeInputs(parsed.inputs);
  } catch {
    return defaultInputs();
  }
}

export function saveInputs(inputs: CalcInputs): void {
  try {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: normalizeInputs(inputs) }),
    );
  } catch {
    // 保存できなくても計算自体は続けられるよう、例外は握りつぶす
  }
}
