import { beforeEach, describe, expect, it } from 'vitest';
import { INPUTS_KEY, SCHEMA_VERSION, loadInputs, saveInputs } from './storage';
import { defaultInputs } from './types';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存がなければ初期値を返す', () => {
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('保存した入力を読み戻せる', () => {
    saveInputs({ total: '12345', people: '5', unit: '500' });
    expect(loadInputs()).toEqual({ total: '12345', people: '5', unit: '500' });
    const raw = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as { version: number };
    expect(raw.version).toBe(SCHEMA_VERSION);
  });

  it('壊れたJSON・未知バージョンは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, '{broken');
    expect(loadInputs()).toEqual(defaultInputs());
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 99, inputs: { total: '1', people: '1', unit: '1' } }),
    );
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('形式の違う項目は初期値として読む', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: SCHEMA_VERSION,
        inputs: { total: 'abc', people: 5, unit: '7' },
      }),
    );
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('inputs がオブジェクトでなければ初期値を返す', () => {
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION, inputs: null }));
    expect(loadInputs()).toEqual(defaultInputs());
  });
});
