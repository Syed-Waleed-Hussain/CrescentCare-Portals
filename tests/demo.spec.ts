import { expect, test } from '@playwright/test'

const workspaces = [
  ['HR / Client', 'Workforce Health Pulse', 'enrollment'],
  ['Insurance Partner', 'Portfolio Risk Pulse', 'claims'],
  ['TPA Operations', 'Operations Command Briefing', 'queue'],
  ['Member', 'Your Care Briefing', 'coverage'],
  ['Provider', 'Provider Action Desk', 'authorizations'],
] as const

for (const [role, briefing, target] of workspaces) {
  test(`${role} entry, login and navigation`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: `Explore Portal: ${role}`, exact: true }).click()
    await expect(page.getByRole('radio', { name: role })).toBeChecked()
    await page.getByRole('button', { name: 'Enter workspace' }).click()
    await expect(page.getByRole('heading', { level: 1, name: briefing })).toBeVisible()
    const actions = page.getByRole('complementary', { name: 'Recommended actions' })
    if(role==='HR / Client'||role==='Insurance Partner'){
      await actions.getByRole('link',{name:'Review policy renewal'}).click()
      await expect(page.getByRole('heading',{level:1,name:/Renewals/})).toBeVisible()
      return
    }
    await expect(actions.getByRole('link')).toHaveCount(3)
    if(role==='TPA Operations'){
      await actions.getByRole('link').first().click()
      await expect(page).toHaveURL(/operations\/(claims|queue)\//)
      await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('link',{name:'Pre-Authorization Desk'}).click()
      await expect(page.getByRole('heading',{name:'Pre-Authorization Desk'})).toBeVisible()
      return
    }
    await actions.getByRole('link', { name: new RegExp(target === 'coverage' ? 'my coverage' : target, 'i') }).first().click()
    await expect(page).toHaveURL(new RegExp(`/${target}$`))
    if (role === 'Member') {
      await expect(page.getByRole('heading', { level: 1, name: 'My Coverage' })).toBeVisible()
      await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('link', { name: 'MyCare Home' }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Good morning, Ahmed.' })).toBeVisible()
      return
    }
    if (role === 'Provider') {
      await expect(page.getByRole('heading', { level: 1, name: 'Pre-Authorizations' })).toBeVisible()
      await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('link', { name: 'Provider Home' }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Willow Quay Hospital' })).toBeVisible()
      return
    }
    await expect(page.getByText('Phase 01 preview')).toBeVisible()
    await page.getByRole('link', { name: 'Back to overview' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Workspace overview' })).toBeVisible()
    await expect(page.locator('.stat')).toHaveCount(3)
  })
}

test('Pulse history persists, stays scoped to the role, and resets', async ({ page }) => {
  await page.goto('/demo/hr')
  await page.getByRole('button', { name: 'Enter workspace' }).click()
  const risk = page.locator('.alert-stack').getByRole('article').filter({ hasText: 'Group policy renewal approaching' })
  await risk.getByText('Why am I seeing this?').click()
  await expect(risk.getByText('within 45 days', { exact: false })).toBeVisible()
  await risk.getByRole('button', { name: 'Acknowledge' }).click()
  await expect(page.getByRole('status')).toHaveText('Alert acknowledged')
  await expect(page.getByText('All clear', { exact: true })).toBeVisible()
  await page.reload()
  const current = page.getByRole('tab', { name: 'Current (0)' })
  await current.focus()
  await current.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'History (1)' })).toBeFocused()
  await expect(page.getByText('Acknowledged', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Switch role' }).click()
  const switcher = page.getByRole('dialog', { name: 'Switch role' })
  await switcher.press('Escape')
  await expect(switcher).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'Switch role' })).toBeFocused()
  await page.getByRole('button', { name: 'Switch role' }).click()
  await switcher.getByRole('button', { name: 'Member' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Your Care Briefing' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'History (0)' })).toBeVisible()
  await expect(page.getByText('Group policy renewal approaching')).toHaveCount(0)
  await page.goto('/demo')
  await expect(page.getByRole('radio', { name: 'Member' })).toBeChecked()
  await page.getByRole('button', { name: 'Enter workspace' }).click()
  await expect(page.getByRole('heading', { name: 'Your Care Briefing' })).toBeVisible()
  await page.getByRole('button', { name: 'Load Showcase Dataset' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Replace local data', exact: true }).click()
  await expect(page).toHaveURL('/demo')
  await expect(page.getByRole('button', { name: 'Load Showcase Dataset' })).toHaveCount(0)
  await page.goto('/portal/hr/pulse')
  await expect(page).toHaveURL('/demo/hr')
  await page.getByRole('button', { name: 'Enter workspace' }).click()
  await expect(page.getByRole('tab', { name: 'History (0)' })).toBeVisible()
})

test('system theme initializes and explicit theme survives refresh', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('demo role selection supports consecutive keyboard changes', async ({ page }) => {
  await page.goto('/demo')
  const member = page.getByRole('radio', { name: 'Member' })
  const provider = page.getByRole('radio', { name: 'Provider' })
  await member.focus()
  await member.press('ArrowDown')
  await expect(provider).toBeChecked()
  await expect(provider).toBeFocused()
  await provider.press('ArrowUp')
  await expect(member).toBeChecked()
  await expect(member).toBeFocused()
})

test('invalid routes recover and deep links require the selected demo role', async ({ page }) => {
  await page.goto('/missing')
  await expect(page.getByRole('heading', { name: 'Page unavailable' })).toBeVisible()
  await page.goto('/demo/missing')
  await expect(page).toHaveURL('/demo')
  await page.goto('/portal/member/not-a-section')
  await expect(page).toHaveURL('/demo/member')
  await page.getByRole('button', { name: 'Enter workspace' }).click()
  await page.goto('/portal/member/not-a-section')
  await expect(page).toHaveURL('/portal/member')
})

for (const width of [375, 768, 1024, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`rendered layouts at ${width}px in ${colorScheme}`, async ({ page }, testInfo) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
      await page.setViewportSize({ width, height: 960 })
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      const check = async (name: string) => {
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        await page.screenshot({ path: testInfo.outputPath(`${name}.png`), fullPage: true })
      }

      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const illustrationOverlaps = await page.locator('.ecosystem').evaluate((illustration) => {
        const boxes = [...illustration.querySelectorAll('.orbit-core, .orbit-node')].map((node) => node.getBoundingClientRect())
        return boxes.some((a, index) => boxes.slice(index + 1).some((b) =>
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top))
      })
      expect(illustrationOverlaps).toBe(false)
      await check('entry')
      await page.getByRole('link', { name: 'Explore Portal: Member' }).click()
      await expect(page.getByRole('heading', { name: 'Enter a workspace' })).toBeVisible()
      await check('login')
      await page.getByRole('button', { name: 'Enter workspace' }).click()
      await expect(page.getByRole('heading', { name: 'Your Care Briefing' })).toBeVisible()
      await check('pulse')

      if (width < 900) {
        await page.getByRole('button', { name: 'Open workspace navigation' }).click()
        const drawer = page.getByRole('dialog', { name: 'Workspace navigation' })
        await expect(drawer).toBeInViewport()
        await check('drawer')
        await drawer.getByRole('link', { name: 'MyCare Home' }).click()
      } else {
        await page.getByRole('button', { name: 'Collapse sidebar' }).click()
        await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
        await page.getByRole('link', { name: 'MyCare Home', exact: true }).click()
      }
      await expect(page.getByRole('heading', { name: 'Good morning, Ahmed.' })).toBeVisible()
      await check('overview')
      await page.getByRole('button', { name: 'Switch role' }).click()
      await expect(page.getByRole('dialog')).toBeInViewport()
      await check('role-switcher')
      expect(errors).toEqual([])
    })
  }
}
