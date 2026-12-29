import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { INPUTS_KEY } from './domain/storage';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存済みの入力で1人あたり・集まる金額・余りを表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { total: '10000', people: '3', unit: '100' } }),
    );
    render(<App />);
    expect(screen.getByRole('heading', { name: '割り勘計算ツール' })).toBeInTheDocument();
    const result = screen.getByLabelText('割り勘計算の結果');
    expect(result).toHaveTextContent('3,400円');
    expect(result).toHaveTextContent('10,200円');
    expect(result).toHaveTextContent('200円');
  });

  it('集まる金額が合計金額を超える割合を表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { total: '10000', people: '3', unit: '100' } }),
    );
    render(<App />);
    // 余り200円は合計10,000円の2.0%
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('合計金額を超える割合');
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('2.0%');
  });

  it('割り切れる人数（2〜10人）を表示する', () => {
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('割り切れる人数（2〜10人）');
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('2人、4人、5人、8人、10人');
  });

  it('割り切れる人数がなければ「なし」と表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { total: '9997', people: '3', unit: '100' } }),
    );
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('割り切れる人数（2〜10人）なし');
  });

  it('合計金額の万円換算を表示する', () => {
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent(
      '合計金額（万円換算）1万円',
    );
  });

  it('1人あたりの千円札換算を表示する', () => {
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('1人あたり（千円札換算）2.5枚分');
  });

  it('余りが0なら超える割合は0.0%と表示する', () => {
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('0.0%');
  });

  it('初期値では10,000円を4人で割って1人2,500円になる', () => {
    render(<App />);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('2,500円');
  });

  it('入力を変えると結果が更新され、入力が保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    const people = screen.getByLabelText('人数');
    await user.clear(people);
    await user.type(people, '3');
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('3,400円');
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { people: string };
    };
    expect(saved.inputs.people).toBe('3');
  });

  it('人数プリセット（2／3／4／5人）で切り替えられ、選択状態が分かる', async () => {
    const user = userEvent.setup();
    render(<App />);
    // 初期値4人では4人ボタンだけが選択状態
    expect(screen.getByRole('button', { name: '4人' })).toHaveAttribute('aria-pressed', 'true');
    for (const label of ['2人', '3人', '5人']) {
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'false');
    }
    await user.click(screen.getByRole('button', { name: '3人' }));
    expect(screen.getByLabelText('人数')).toHaveValue(3);
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('3,400円');
    expect(screen.getByRole('button', { name: '3人' })).toHaveAttribute('aria-pressed', 'true');
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { people: string };
    };
    expect(saved.inputs.people).toBe('3');
    // プリセット外の人数ではどれも選択状態にならない
    const people = screen.getByLabelText('人数');
    await user.clear(people);
    await user.type(people, '7');
    for (const label of ['2人', '3人', '4人', '5人']) {
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('端数処理単位を変えると切り上げ単位が変わる', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { total: '10000', people: '3', unit: '100' } }),
    );
    render(<App />);
    await user.selectOptions(screen.getByLabelText('端数処理単位'), '1000');
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('4,000円');
  });

  it('合計金額が0ならエラーと — を表示する', async () => {
    const user = userEvent.setup();
    render(<App />);
    const total = screen.getByLabelText('合計金額（円）');
    await user.clear(total);
    await user.type(total, '0');
    expect(screen.getByRole('alert')).toHaveTextContent('合計金額は1円以上');
    expect(screen.getByLabelText('割り勘計算の結果')).toHaveTextContent('—');
  });

  it('初期値に戻すボタンが働く', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { total: '9997', people: '7', unit: '500' } }),
    );
    render(<App />);
    await user.click(screen.getByRole('button', { name: '初期値に戻す' }));
    expect(screen.getByLabelText('合計金額（円）')).toHaveValue(10000);
    expect(screen.getByLabelText('人数')).toHaveValue(4);
    expect(screen.getByLabelText('端数処理単位')).toHaveValue('100');
  });

  it('結果をコピーすると全行がクリップボードへ入り成功表示になる', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: { writeText } });
    render(<App />);
    await user.click(screen.getByRole('button', { name: /コピーボタン/ }));
    expect(await screen.findByText('コピーしました')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('1人あたり: 2,500円'));
    vi.unstubAllGlobals();
  });

  it('クリップボードが使えない場合は失敗表示になる', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: undefined });
    render(<App />);
    await user.click(screen.getByRole('button', { name: /コピーボタン/ }));
    expect(await screen.findByText('コピーできませんでした')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
