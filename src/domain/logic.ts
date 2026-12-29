/**
 * 割り勘の純粋な計算（spec.md「計算の仕様」参照）。
 * 1人あたりは指定した端数処理単位で切り上げ、集まる金額と余りも出す。
 */
import { ROUNDING_UNITS } from './types';

export interface SplitResult {
  /** 合計金額（円） */
  total: number;
  /** 人数 */
  people: number;
  /** 端数処理単位（円） */
  unit: number;
  /** 1人あたり（単位で切り上げ、円） */
  perPerson: number;
  /** 集まる金額（perPerson × people、円） */
  collected: number;
  /** 余り（collected - total、円）。切り上げのため0以上 */
  surplus: number;
}

/** 数値文字列を非負の整数として解析する。不正なら null。 */
export function parseAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : null;
}

/**
 * 合計金額・人数・端数処理単位から割り勘を計算する。
 * 合計が0以下、人数が1未満、単位が選択肢外、不正な入力は null。
 */
export function calcSplit(total: string, people: string, unit: string): SplitResult | null {
  const totalAmount = parseAmount(total);
  const peopleCount = parseAmount(people);
  const unitAmount = parseAmount(unit);
  if (totalAmount === null || peopleCount === null || unitAmount === null) return null;
  if (totalAmount <= 0 || peopleCount < 1) return null;
  if (!(ROUNDING_UNITS as readonly number[]).includes(unitAmount)) return null;
  const perPerson = Math.ceil(totalAmount / peopleCount / unitAmount) * unitAmount;
  const collected = perPerson * peopleCount;
  return {
    total: totalAmount,
    people: peopleCount,
    unit: unitAmount,
    perPerson,
    collected,
    surplus: collected - totalAmount,
  };
}

/**
 * 集まる金額が合計金額を超える割合（%、余り÷合計金額×100）。
 * 合計0は 0（ゼロ除算しない）。表示用で、保存はしない。
 */
export function surplusRatioPercent(surplus: number, total: number): number {
  if (total === 0) return 0;
  return (surplus / total) * 100;
}

/** 数値を3桁区切りで整形する。 */
export function formatNumber(value: number): string {
  return value.toLocaleString('ja-JP');
}

/** 金額を「12,345円」形式に整形する。 */
export function formatYen(value: number): string {
  return `${formatNumber(value)}円`;
}

/** 結果行をコピー用のテキスト（1行に「ラベル: 値」）に整形する。 */
export function formatResultText(rows: { label: string; value: string }[]): string {
  return rows.map((row) => `${row.label}: ${row.value}`).join('\n');
}

const DIVISIBLE_RANGE = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/** 合計金額を2〜10人で割って余り0になる人数の一覧。合計0以下は空配列。 */
export function divisiblePeopleCounts(total: number): number[] {
  if (total <= 0) return [];
  return DIVISIBLE_RANGE.filter((people) => total % people === 0);
}

/** 割り切れる人数の配列を表示用に整形する。空配列の場合は「なし」。 */
export function formatDivisiblePeople(peopleCounts: number[]): string {
  if (peopleCounts.length === 0) return 'なし';
  return peopleCounts.map((people) => `${people}人`).join('、');
}

/** 金額を万円に換算して整形する（末尾の不要な0は付けない）。 */
export function formatManYen(amount: number): string {
  const formatted = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 4 }).format(
    amount / 10000,
  );
  return `${formatted}万円`;
}

/** 金額を千円札何枚分かに換算して整形する（末尾の不要な0は付けない）。 */
export function formatThousandYenBills(amount: number): string {
  const formatted = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 3 }).format(amount / 1000);
  return `${formatted}枚分`;
}
