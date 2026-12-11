import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SECTIONS = ['adhd', 'brain', 'impulsivity', 'lying', 'taking', 'pause'] as const;

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

/** True when the WebGL canvas has drawn something other than the clear colour. */
async function canvasHasContent(page: Page) {
  const canvas = page.locator('[data-testid=stage-canvas] canvas');
  await expect(canvas).toBeVisible();
  const shot = await canvas.screenshot();
  // PNG of a blank transparent canvas compresses to a tiny file; a rendered scene does not.
  return shot.byteLength > 15_000;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('document is Hebrew RTL', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
});

test('all six sections render their 3D scene without errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.getByTestId('start').click();
  for (const id of SECTIONS) {
    await page.getByTestId(`nav-${id}`).click();
    await expect(page.locator(`main[data-section=${id}]`)).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await canvasHasContent(page), `scene for ${id}`).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('next / previous / pause / replay / reset controls work', async ({ page }) => {
  const errors = trackErrors(page);
  await page.getByTestId('start').click();
  await page.getByTestId('next').click();
  await expect(page.locator('main[data-section=brain]')).toBeVisible();
  await page.getByTestId('prev').click();
  await expect(page.locator('main[data-section=adhd]')).toBeVisible();

  await page.getByTestId('pause').click();
  await expect(page.getByRole('status')).toHaveText('מושהה');
  await page.getByTestId('pause').click();
  await expect(page.getByRole('status')).toHaveCount(0);

  await page.getByTestId('tab-brain').click();
  await page.getByTestId('region-pfc').click();
  await expect(page.getByTestId('region-info')).toBeVisible();
  await page.getByTestId('reset').click();
  // reset remounts the section: selection cleared
  await expect(page.getByTestId('region-info')).toHaveCount(0);
  await page.getByTestId('replay').click();
  expect(errors).toEqual([]);
});

test('clicking on the 3D brain selects a region', async ({ page }) => {
  await page.getByTestId('start').click();
  await page.getByTestId('tab-brain').click();
  const canvas = page.locator('[data-testid=stage-canvas] canvas');
  await page.waitForTimeout(1500);
  const box = (await canvas.boundingBox())!;
  // click around the centre of the brain
  let selected = false;
  for (const [fx, fy] of [[0.5, 0.45], [0.4, 0.4], [0.6, 0.5], [0.55, 0.35]]) {
    await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
    if (await page.getByTestId('region-info').count()) {
      selected = true;
      break;
    }
  }
  expect(selected).toBe(true);
});

test('camera toolbar buttons change the view', async ({ page }) => {
  await page.getByTestId('start').click();
  await page.waitForTimeout(1500);
  const canvas = page.locator('[data-testid=stage-canvas] canvas');
  await page.getByTestId('pause').click(); // stop idle sway for a stable comparison
  await page.waitForTimeout(300);
  const before = await canvas.screenshot();
  await page.getByRole('button', { name: 'התקרבות' }).click();
  await page.waitForTimeout(800);
  const after = await canvas.screenshot();
  expect(Buffer.compare(before, after)).not.toBe(0);
});

test('scenario interactions: impulse, lying, taking, pause', async ({ page }) => {
  const errors = trackErrors(page);
  await page.getByTestId('start').click();

  await page.getByTestId('nav-impulsivity').click();
  await page.getByTestId('impulse-play').click();
  await page.getByTestId('impulse-next').click();
  await expect(page.getByTestId('impulse-stage-card')).toContainText('דחף או רצון');
  await page.getByTestId('tab-compare').click();
  for (const m of ['immediate', 'pause', 'alternative']) await page.getByTestId(`path-${m}`).click();

  await page.getByTestId('nav-lying').click();
  await page.getByTestId('lying-reveal').click();
  for (const id of ['fear', 'shame', 'conflict', 'automatic', 'concealment', 'explaining', 'other']) {
    await page.getByTestId(`lying-${id}`).click();
    await expect(page.getByTestId('lying-detail')).toBeVisible();
  }

  await page.getByTestId('nav-taking').click();
  for (const id of ['impulsive', 'ask', 'walk-away', 'help', 'deliberate', 'emotional-social']) {
    await page.getByTestId(`taking-${id}`).click();
    await expect(page.getByTestId('taking-detail')).toBeVisible();
  }

  await page.getByTestId('nav-pause').click();
  await page.getByTestId('pause-step-pause').click();
  await expect(page.getByTestId('pause-step-card')).toContainText('לעצור');
  await page.getByTestId('tab-message').click();
  await expect(page.getByTestId('core-message')).toContainText('ההתנהגות שלך לא מגדירה מי את');
  expect(errors).toEqual([]);
});

test('reduced motion can be toggled and is respected from the OS setting', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByTestId('start').click();
  await expect(page.getByTestId('reduced-motion')).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
  await page.getByTestId('reduced-motion').uncheck();
  await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'false');
});

test('nothing is written to browser storage', async ({ page }) => {
  await page.getByTestId('start').click();
  await page.getByTestId('therapist-toggle').click();
  await page.getByTestId('nav-pause').click();
  const sizes = await page.evaluate(() => [localStorage.length, sessionStorage.length]);
  expect(sizes).toEqual([0, 0]);
});

test('no serious accessibility violations in each section', async ({ page }) => {
  await page.getByTestId('start').click();
  for (const id of SECTIONS) {
    await page.getByTestId(`nav-${id}`).click();
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page }).exclude('.html-layer').analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${id}: ${v.id} – ${v.nodes.length}`)).toEqual([]);
  }
});
