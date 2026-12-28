import { expect, test } from '@playwright/test';

test('タイトルと割り勘計算の結果が表示される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '割り勘計算ツール' })).toBeVisible();
  await page.getByLabel('合計金額（円）').fill('10000');
  await page.getByLabel('人数', { exact: true }).fill('3');
  await expect(page.getByLabel('割り勘計算の結果')).toContainText('3,400円');
  await expect(page.getByLabel('割り勘計算の結果')).toContainText('10,200円');
});

test('入力が再読み込みしても残る', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('人数', { exact: true }).fill('7');
  await page.reload();
  await expect(page.getByLabel('人数', { exact: true })).toHaveValue('7');
});
