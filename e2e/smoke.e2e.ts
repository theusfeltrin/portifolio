import { expect, test } from '@playwright/test';

test('carrega sem rolagem lateral no celular', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('playground cria uma transação no modo demo', async ({ page }) => {
  await page.goto('/#portfolio');
  await page.getByRole('button', { name: /Enviar request/i }).click();
  await expect(page.getByText('201 Created')).toBeVisible();
});

test('formulário de contato aponta campos vazios', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByRole('button', { name: /Enviar mensagem/i }).click();
  for (const field of ['name', 'email', 'message']) {
    await expect(page.locator(`#${field}`)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  }
});
