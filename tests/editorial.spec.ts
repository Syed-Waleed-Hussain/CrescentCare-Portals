import { expect, test } from '@playwright/test'

test('the wallet preview and featured briefing retain their keyboard actions', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/demo/member')
  await page.getByRole('button', { name: 'Enter workspace' }).click()

  await expect(page.getByRole('button', { name: 'Open workspace navigation' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(900)
  const featured = page.locator('.alert-featured')
  await expect(featured.getByRole('heading')).toHaveText('A claim needs a receipt')
  const evidence = featured.getByText('Why am I seeing this?')
  await evidence.focus()
  await evidence.press('Enter')
  await expect(featured.getByText(/Record CLM-26001/)).toBeVisible()
  await expect(featured.getByRole('link', { name: 'Add receipt' })).toHaveAttribute('href', '/portal/member/claims/CLM-26001')

  await page.getByRole('link', { name: 'Go to MyCare Home' }).click()
  const wallet = page.getByRole('link', { name: 'Open your digital wallet' })
  await wallet.focus()
  await wallet.press('Enter')
  await expect(page.getByRole('heading', { name: 'My Health Card', exact: true })).toBeVisible()
  await page.getByRole('tab', { name: 'Sara' }).click()
  await expect(page.locator('.my-health-card').getByRole('heading', { name: 'Sara Khan' })).toBeVisible()
})

