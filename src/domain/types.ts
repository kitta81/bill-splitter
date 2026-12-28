/** 割り勘の入力。金額は円、人数は人、端数処理単位は円。 */
export interface CalcInputs {
  total: string;
  people: string;
  unit: string;
}

/** 端数処理単位の選択肢（円）。1人あたりをこの単位で切り上げる。 */
export const ROUNDING_UNITS = [1, 10, 100, 500, 1000] as const;

/** 人数プリセット（ワンタップで切り替える候補）。 */
export const PEOPLE_PRESETS = [2, 3, 4, 5] as const;

export const DEFAULT_INPUTS: CalcInputs = { total: '10000', people: '4', unit: '100' };

/** 初期入力。 */
export function defaultInputs(): CalcInputs {
  return { ...DEFAULT_INPUTS };
}
