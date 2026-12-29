import { describe, expect, it } from 'vitest';
import {
  calcSplit,
  divisiblePeopleCounts,
  formatDivisiblePeople,
  formatManYen,
  formatNumber,
  formatResultText,
  formatThousandYenBills,
  formatYen,
  parseAmount,
  surplusRatioPercent,
} from './logic';

describe('parseAmount', () => {
  it('非負の整数文字列を解析する', () => {
    expect(parseAmount('0')).toBe(0);
    expect(parseAmount(' 12345 ')).toBe(12345);
  });

  it('小数・負数・空・文字は null', () => {
    expect(parseAmount('1.5')).toBeNull();
    expect(parseAmount('-100')).toBeNull();
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('1,000')).toBeNull();
  });
});

describe('calcSplit', () => {
  it('割り切れる場合は余り0', () => {
    expect(calcSplit('10000', '4', '100')).toEqual({
      total: 10000,
      people: 4,
      unit: 100,
      perPerson: 2500,
      collected: 10000,
      surplus: 0,
    });
  });

  it('1円単位では切り上げて余りが出る', () => {
    const result = calcSplit('10000', '3', '1');
    expect(result?.perPerson).toBe(3334);
    expect(result?.collected).toBe(10002);
    expect(result?.surplus).toBe(2);
  });

  it('100円単位で切り上げる', () => {
    const result = calcSplit('10000', '3', '100');
    expect(result?.perPerson).toBe(3400);
    expect(result?.collected).toBe(10200);
    expect(result?.surplus).toBe(200);
  });

  it('500円・1000円単位でも切り上げる', () => {
    expect(calcSplit('10000', '3', '500')?.perPerson).toBe(3500);
    expect(calcSplit('10000', '3', '1000')?.perPerson).toBe(4000);
  });

  it('1人なら合計を単位で切り上げた金額になる', () => {
    const result = calcSplit('1234', '1', '100');
    expect(result?.perPerson).toBe(1300);
    expect(result?.surplus).toBe(66);
  });

  it('合計0・人数0は null', () => {
    expect(calcSplit('0', '4', '100')).toBeNull();
    expect(calcSplit('10000', '0', '100')).toBeNull();
  });

  it('不正な入力・選択肢外の単位は null', () => {
    expect(calcSplit('', '4', '100')).toBeNull();
    expect(calcSplit('10000', '', '100')).toBeNull();
    expect(calcSplit('10000', '4', '7')).toBeNull();
    expect(calcSplit('-100', '4', '100')).toBeNull();
  });
});

describe('formatNumber / formatYen / formatResultText', () => {
  it('3桁区切りと円表示', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
    expect(formatYen(2500)).toBe('2,500円');
    expect(formatYen(0)).toBe('0円');
  });

  it('結果行をコピー用テキストにする', () => {
    expect(
      formatResultText([
        { label: '1人あたり', value: '2,500円' },
        { label: '余り', value: '0円' },
      ]),
    ).toBe('1人あたり: 2,500円\n余り: 0円');
    expect(formatResultText([])).toBe('');
  });
});

describe('surplusRatioPercent', () => {
  it('余りが合計金額に占める割合を%で返す', () => {
    expect(surplusRatioPercent(200, 10000)).toBeCloseTo(2.0);
    expect(surplusRatioPercent(66, 1234)).toBeCloseTo(5.348, 3);
  });

  it('余り0は0%、合計0は0%（ゼロ除算しない）', () => {
    expect(surplusRatioPercent(0, 10000)).toBe(0);
    expect(surplusRatioPercent(100, 0)).toBe(0);
  });
});

describe('divisiblePeopleCounts', () => {
  it('2〜10人で合計を割り切れる人数を返す', () => {
    expect(divisiblePeopleCounts(10000)).toEqual([2, 4, 5, 8, 10]);
    expect(divisiblePeopleCounts(9)).toEqual([3, 9]);
  });
  it('該当なし・合計0以下は空配列', () => {
    expect(divisiblePeopleCounts(9997)).toEqual([]);
    expect(divisiblePeopleCounts(0)).toEqual([]);
    expect(divisiblePeopleCounts(-100)).toEqual([]);
  });
});

describe('formatDivisiblePeople', () => {
  it('人数の一覧を表示用に整形する', () => {
    expect(formatDivisiblePeople([2, 4, 5])).toBe('2人、4人、5人');
  });
  it('空配列の場合は「なし」を返す', () => {
    expect(formatDivisiblePeople([])).toBe('なし');
  });
});

describe('formatManYen', () => {
  it('合計金額を万円換算し末尾の不要な0なしで返す', () => {
    expect(formatManYen(10000)).toBe('1万円');
    expect(formatManYen(12345)).toBe('1.2345万円');
    expect(formatManYen(2500)).toBe('0.25万円');
    expect(formatManYen(0)).toBe('0万円');
    expect(formatManYen(1234500)).toBe('123.45万円');
  });
});

describe('formatThousandYenBills', () => {
  it('千円札何枚分かを末尾の不要な0なしで返す', () => {
    expect(formatThousandYenBills(2500)).toBe('2.5枚分');
    expect(formatThousandYenBills(4000)).toBe('4枚分');
    expect(formatThousandYenBills(3334)).toBe('3.334枚分');
    expect(formatThousandYenBills(0)).toBe('0枚分');
    expect(formatThousandYenBills(1234500)).toBe('1,234.5枚分');
  });
});
