import { expect, test } from '@playwright/test'

test('home renders the seeded hero and chrome', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Bag, 0 items$/ })).toBeVisible()
})

test('shop filters keep the URL in sync', async ({ page }) => {
  await page.goto('/shop')
  const cards = page.locator('main a[href^="/products/"]')
  await expect(cards.first()).toBeVisible()
  const total = await cards.count()
  await page.goto('/shop?sale=1')
  await expect(page.getByRole('heading', { name: 'Sale' })).toBeVisible()
  expect(await cards.count()).toBeLessThan(total)
})

test('a product goes into the bag once a size is chosen', async ({ page }) => {
  // A product with several sizes, so nothing is preselected.
  await page.goto('/products/quilted-puffer-jacket')
  const add = page.getByRole('button', { name: /^Add to bag/ })
  await add.click()
  // Scoped to main: Next's route announcer is also role="alert".
  await expect(page.getByRole('main').getByRole('alert')).toHaveText(
    'Choose a size to add this to your bag.',
  )
  await page.getByRole('radiogroup').getByRole('radio', { disabled: false }).first().click()
  await add.click()
  await expect(page.getByRole('button', { name: /^Bag, 1 item$/ })).toBeVisible()
})

test('admin pages are hidden from visitors', async ({ page }) => {
  for (const path of ['/build', '/build/enter', '/admin', '/admin/login']) {
    const response = await page.goto(path)
    expect(response?.status(), path).toBe(404)
    await expect(page, path).toHaveURL(new RegExp(`${path}$`))
  }
})
