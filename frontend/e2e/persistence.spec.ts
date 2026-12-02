import { expect, test } from '@playwright/test'

test('an anonymous artwork view is deduplicated across a refresh', async ({
  page,
}) => {
  await page.goto('/')
  const artworksUrl = new URL('/api/artworks', page.url()).toString()
  await expect
    .poll(
      async () => {
        const response = await page.request.get(artworksUrl)
        if (!response.ok()) return 0
        return (await response.json()).length
      },
      { timeout: 30_000 },
    )
    .toBe(5)
  await page.reload()

  const sample = page.locator('.sample-grid .artwork-card').first()
  await expect(page.locator('.sample-grid .artwork-card')).toHaveCount(3)
  const artworkTitle = await sample.locator('h2').innerText()
  await sample.getByRole('link', { name: `View ${artworkTitle}` }).click()

  const viewCount = page
    .locator('.detail-stats span')
    .filter({ hasText: 'views' })
  await expect(viewCount).toContainText('1 views')
  await page.reload()
  await expect(viewCount).toContainText('1 views')
})
