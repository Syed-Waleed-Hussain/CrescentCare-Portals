import { expect, test, type Page } from '@playwright/test'

const prv = '/portal/provider'
const ops = '/portal/operations'

async function enter(page: Page, role = 'provider') {
  await page.goto('/demo/' + role)
  await page.getByRole('button', { name: 'Enter workspace' }).click()
  await expect(page).toHaveURL(new RegExp('/portal/' + role + '/pulse'))
}

test('Facility selection and organization type switching (Hospital vs Clinic vs Lab)', async ({ page }) => {
  await enter(page, 'provider')
  await page.goto(prv)

  // Default facility is Willow Quay Hospital
  await expect(page.locator('.prv-hero h1')).toContainText('Willow Quay Hospital')
  await expect(page.locator('.prv-hero-badges')).toContainText('Hospital')

  // Switch to Cedarline Family Clinic (Clinic)
  await page.locator('#facility-switch').selectOption('cedar-clinic')
  await expect(page.locator('.prv-hero h1')).toContainText('Cedarline Family Clinic')
  await expect(page.locator('.prv-hero-badges')).toContainText('Clinic')
  await expect(page.getByText(/OUTPATIENT CLINIC WORKLOAD/i)).toBeVisible()

  // Switch to Lumen Grove Diagnostics (Lab)
  await page.locator('#facility-switch').selectOption('lumen-lab')
  await expect(page.locator('.prv-hero h1')).toContainText('Lumen Grove Diagnostics')
  await expect(page.locator('.prv-hero-badges')).toContainText('Lab')
  await expect(page.getByText(/DIAGNOSTIC TEST WORKLOAD/i)).toBeVisible()
})

test('Member eligibility verification and invalid member rejection', async ({ page }) => {
  await enter(page, 'provider')
  await page.goto(prv + '/eligibility')

  // Test valid member verification
  const searchInput = page.getByLabel('Search Patient by Member ID or Full Name')
  await searchInput.fill('CC-M-1048')

  await expect(page.locator('.prv-verification-result')).toBeVisible()
  await expect(page.locator('.prv-verification-result h3')).toContainText('Ahmed Khan')
  await expect(page.locator('.prv-verification-status')).toContainText('Eligible for Cashless Care')
  await expect(page.getByText('Essential Tier')).toBeVisible()
  await expect(page.getByText('Hospitalization')).toBeVisible()

  // Test invalid member rejection
  await searchInput.fill('CC-M-9999')
  await expect(page.getByRole('alert')).toContainText('No matching synthetic member found')
  await expect(page.locator('.prv-verification-result')).toHaveCount(0)
})

test('Patient encounter creation from verification and encounter status update', async ({ page }) => {
  await enter(page, 'provider')
  await page.goto(prv + '/eligibility')

  // Verify member and click start encounter
  await page.getByLabel('Search Patient by Member ID or Full Name').fill('Ahmed Khan')
  await page.getByRole('button', { name: /Start Patient Encounter/i }).click()

  // Encounter dialog should open
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Encounter / Visit Title').fill('Cardiology Diagnostic Consultation')
  await dialog.getByLabel('Clinical Care Summary').fill('Routine cardiovascular evaluation and vital checks.')
  await dialog.getByRole('button', { name: 'Create Encounter' }).click()

  // Encounter appears in encounters list
  await page.goto(prv + '/encounters')
  await expect(page.getByText('Cardiology Diagnostic Consultation')).toBeVisible()

  // Click into encounter detail and update status
  await page.getByText('Cardiology Diagnostic Consultation').click()
  await expect(page.getByRole('heading', { level: 2, name: 'Encounter Clinical Overview' })).toBeVisible()

  await page.getByRole('button', { name: /Discharge Patient|Complete Visit/i }).click()
  await expect(page.getByRole('status')).toBeVisible()
})

test('Cross-portal Pre-Authorization journey (Provider -> TPA Request -> Provider Response -> TPA Approval)', async ({ page }) => {
  // Step 1: Provider submits pre-authorization
  await enter(page, 'provider')
  await page.goto(prv + '/authorizations')
  await page.getByRole('button', { name: 'Request Pre-Authorization' }).click()

  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Patient / Member').selectOption('CC-M-1048')
  await dialog.getByLabel('Estimated Treatment Charges (PKR)').fill('75000')
  await dialog.getByLabel('Clinical Justification & Notes').fill('Scheduled elective orthopedic surgical procedure.')
  await dialog.getByRole('button', { name: 'Submit Request' }).click()

  // Find newly created care request
  const newAuthLink = page.locator('.prv-case-row').filter({ hasText: 'Ahmed Khan' }).first()
  await expect(newAuthLink).toBeVisible()
  const authText = await newAuthLink.innerText()
  const authIdMatch = authText.match(/CARE-\d+/)
  expect(authIdMatch).not.toBeNull()
  const authId = authIdMatch![0]

  // Step 2: TPA reviewer inspects and requests more information
  await enter(page, 'operations')
  await page.goto(ops + '/queue/' + authId)
  await expect(page.getByRole('heading', { level: 1, name: authId })).toBeVisible()

  await page.getByRole('button', { name: 'Start review' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()

  await page.getByRole('button', { name: 'Request information' }).click()
  const tpaDialog = page.getByRole('dialog')
  await tpaDialog.getByLabel('Decision reason').fill('Please provide pre-operative radiological imaging report.')
  await tpaDialog.getByRole('button', { name: 'Confirm action' }).click()

  // Step 3: Provider views request and sends clarification
  await enter(page, 'provider')
  await page.goto(prv + '/authorizations/' + authId)
  await expect(page.getByText('More Information Required').first()).toBeVisible()
  await expect(page.getByText(/pre-operative radiological imaging report/i).first()).toBeVisible()

  await page.getByLabel('Provider Response / Clinical Clarification').fill('Radiology imaging reports uploaded: bilateral knee X-ray shows Grade III osteoarthritis.')
  await page.getByRole('button', { name: 'Send Response to TPA' }).click()
  await expect(page.getByRole('status')).toContainText('resumed')

  // Step 4: TPA approves the authorization
  await enter(page, 'operations')
  await page.goto(ops + '/queue/' + authId)
  await expect(page.getByText('Under Review').first()).toBeVisible()
  await page.getByRole('button', { name: 'Approve' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()

  // Step 5: Provider sees approval and download button
  await enter(page, 'provider')
  await page.goto(prv + '/authorizations/' + authId)
  await expect(page.getByText('Pre-Authorization Approved').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /View Demo Authorization Letter/i })).toBeVisible()
})

test('Cross-portal Claims & Settlement workflow (Provider Claim -> TPA Approval & Settlement)', async ({ page }) => {
  // Step 1: Provider submits claim invoice
  await enter(page, 'provider')
  await page.goto(prv + '/claims')
  await page.getByRole('button', { name: 'Prepare New Claim' }).click()

  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Patient / Member').selectOption('CC-M-1049')
  await dialog.getByPlaceholder('Description').first().fill('Hospital Inpatient Room & Surgical Fees')
  await dialog.getByPlaceholder('Amount (PKR)').first().fill('12000')
  await dialog.getByRole('button', { name: 'Submit Claim to TPA' }).click()

  // Verify claim created
  const newClaimLink = page.locator('.prv-case-row').filter({ hasText: 'PKR 12,000' }).first()
  await expect(newClaimLink).toBeVisible()
  const claimText = await newClaimLink.innerText()
  const claimIdMatch = claimText.match(/CLM-\d+/)
  expect(claimIdMatch).not.toBeNull()
  const claimId = claimIdMatch![0]

  // Step 2: TPA reviews, approves and settles claim
  await enter(page, 'operations')
  await page.goto(ops + '/claims/' + claimId)
  await expect(page.getByRole('heading', { level: 1, name: claimId })).toBeVisible()

  await page.getByRole('button', { name: 'Start review' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()

  await page.getByRole('button', { name: 'Approve' }).click()
  const approveDialog = page.getByRole('dialog')
  await approveDialog.getByLabel('Approved amount (whole PKR)').fill('12000')
  await approveDialog.getByRole('button', { name: 'Confirm action' }).click()

  await page.getByRole('button', { name: 'Start payment processing' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()

  await page.getByRole('button', { name: 'Record settlement' }).click()
  await page.getByRole('button', { name: 'Confirm action' }).click()

  // Step 3: Provider verifies settlement in its ledger
  await enter(page, 'provider')
  await page.goto(prv + '/settlements')
  await expect(page.locator('.prv-stats-strip')).toContainText('Settled')
  await expect(page.locator('.prv-cases-list')).toContainText(claimId)
})

test('Facility scoping and privacy boundaries (Willow Quay Hospital vs Cedarline Family Clinic)', async ({ page }) => {
  await enter(page, 'provider')
  await page.goto(prv + '/claims')

  // Willow Quay Hospital should see CLM-26004
  await expect(page.locator('.prv-cases-list')).toContainText('CLM-26004')

  // Willow Quay Hospital should NOT see CLM-26001 (which belongs to Cedarline Clinic)
  await expect(page.locator('.prv-cases-list')).not.toContainText('CLM-26001')

  // Switch to Cedarline Family Clinic
  await page.goto(prv)
  await page.locator('#facility-switch').selectOption('cedar-clinic')
  await page.goto(prv + '/claims')

  // Cedarline Clinic sees CLM-26001
  await expect(page.locator('.prv-cases-list')).toContainText('CLM-26001')
  // Cedarline Clinic does NOT see CLM-26004
  await expect(page.locator('.prv-cases-list')).not.toContainText('CLM-26004')
})

test('Confidentiality: TPA internal reviewer notes are hidden from Provider communications', async ({ page }) => {
  await enter(page, 'operations')
  await page.goto(ops + '/inbox')
  await page.getByLabel('Correspondent').selectOption('Provider')
  await expect(page.getByRole('heading', { name: /Confirm invoice reconciliation/ })).toBeVisible()
  await page.getByLabel('Message or internal note').fill('CONFIDENTIAL: Underwriter risk assessment pending.')
  await page.getByRole('button', { name: 'Internal note' }).click()

  await page.getByLabel('Message or internal note').fill('Public communication: We are coordinating with the hospital.')
  await page.getByRole('button', { name: 'Reply' }).click()

  // Provider checks communications
  await enter(page, 'provider')
  await page.goto(prv + '/communications')
  await expect(page.getByText('Public communication: We are coordinating with the hospital.')).toBeVisible()
  await expect(page.getByText('CONFIDENTIAL: Underwriter risk assessment pending.')).toHaveCount(0)
})

for (const width of [375, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Provider workspaces ${width} ${theme}`, async ({ page }, info) => {
      test.setTimeout(180000)
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })

      await enter(page, 'provider')

      for (const section of [
        '',
        'eligibility',
        'encounters',
        'encounters/ENC-26001',
        'authorizations',
        'authorizations/CARE-26001',
        'cases',
        'claims',
        'claims/CLM-26004',
        'documents',
        'settlements',
        'communications',
        'analytics',
        'profile',
        'settings',
      ]) {
        await page.goto(prv + (section ? '/' + section : ''))
        await expect(page.locator('.prv')).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth), section).toBeLessThanOrEqual(width + 1)
        if (['', 'authorizations/CARE-26001'].includes(section)) {
          await page.screenshot({ path: info.outputPath(section ? 'auth.png' : 'home.png') })
        }
      }
      expect(errors).toEqual([])
    })
  }
}
