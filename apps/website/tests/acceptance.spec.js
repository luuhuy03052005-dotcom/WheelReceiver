import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const artifactScreenshotsDir = path.resolve(currentDir, '../../../artifacts/website-ui-audit');
fs.mkdirSync(artifactScreenshotsDir, { recursive: true });

test.describe('WheelReceiver product-stage website, expanded Guide Hub & Chatbot', () => {
  test('AC-01..AC-05, AC-17 & AC-21..AC-23: concise landing, iOS setup, glass/Bento and responsive menu', async ({ page, browserName }) => {
    const requestedUrls = [];
    const pageErrors = [];
    page.on('request', req => requestedUrls.push(req.url()));
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    expect(requestedUrls.some(u => /three|DemoViewport/i.test(u))).toBe(false);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Biến điện thoại thành');
    await expect(page.getByRole('link', { name: 'Mở thư viện cẩm nang' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Mở thư viện cẩm nang' })).toHaveAttribute('href', '/cam-nang/');
    await expect(page.getByRole('link', { name: 'Xem bản tải Windows' })).toBeVisible();
    await expect(page.getByText('Ảnh chụp sản phẩm thật')).toBeVisible();
    await expect(page.getByText('iPhone / iPad: không cần App Store')).toBeVisible();
    await expect(page.locator('#ios-home-screen li')).toHaveCount(4);
    await expect(page.locator('#ios-home-screen')).toContainText('Mở dưới dạng ứng dụng web');
    await expect(page.locator('#thu-vien-cam-nang')).toHaveCount(0);
    expect(requestedUrls.some(u => /hero-controller(?:-720)?\.webp/i.test(u))).toBe(true);
    await expect(page.locator('#tong-quan .glass-panel')).toHaveCount(1);
    await expect(page.locator('.story-bento-grid article')).toHaveCount(3);
    expect(await page.locator('.glass-card').count()).toBeGreaterThanOrEqual(12);

    const sectionOrderIsCorrect = await page.evaluate(() => {
      const hero = document.querySelector('#tong-quan');
      const ios = document.querySelector('#ios-home-screen');
      const connect = document.querySelector('#cach-ket-noi');
      return Boolean(
        hero && ios && connect &&
        (hero.compareDocumentPosition(ios) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        (ios.compareDocumentPosition(connect) & Node.DOCUMENT_POSITION_FOLLOWING)
      );
    });
    expect(sectionOrderIsCorrect).toBe(true);

    if (browserName === 'chromium') {
      await page.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-desktop-hero-1440.png'), fullPage: false });
      const iosSection = page.locator('#ios-home-screen');
      await iosSection.evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(700);
      await iosSection.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-desktop-ios-steps.png') });
    }

    // 3 Plans always coming soon with zero currency prices or buy buttons
    const plansSection = page.locator('#cac-goi');
    await expect(plansSection.locator('article')).toHaveCount(3);
    const plansText = await plansSection.innerText();
    expect(plansText).toContain('Dùng thử');
    expect(plansText).toContain('Tháng');
    expect(plansText).toContain('Năm');
    expect(plansText).toContain('Sắp ra mắt');
    expect(plansText).not.toMatch(/0đ|mua ngay/i);

    // Download section serves verified v1.0.11 Windows installer R2 link
    const prodDl = page.locator('#tai-xuong a[download]');
    await expect(prodDl).toHaveCount(1);
    await expect(prodDl).toHaveAttribute(
      'href',
      'https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.11.exe'
    );
    await expect(page.locator('#tai-xuong')).toContainText('Windows 10 / 11');

    // Landing page keeps only the 4 most important questions; full FAQ lives in the Guide page.
    await expect(page.locator('#faq details')).toHaveCount(4);
    await page.locator('#faq summary').first().click();
    await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');

    // Check responsive widths: 1440, 768, 390, 320 -> zero horizontal overflow
    for (const [width, height] of [[1440, 900], [768, 1024], [390, 844], [320, 720]]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `Horizontal overflow detected at ${width}x${height}`).toBe(false);
    }

    // Mobile screenshot at 390px + drawer Escape
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    if (browserName === 'chromium') {
      await page.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-mobile-390.png'), fullPage: false });
    }
    const menuBtn = page.getByRole('button', { name: /menu điều hướng/i });
    await menuBtn.click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-nav-drawer')).toBeHidden();
    expect(pageErrors).toEqual([]);
  });

  test('Interactive Hero Bento, 10-Chapter Guide Hub (Per-Game Filters) & Gemini Setup Chatbot', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const tablist = page.getByRole('tablist', { name: 'Chuyển màn hình sản phẩm' });
    await expect(tablist.getByRole('tab')).toHaveCount(4);
    await tablist.getByRole('tab', { name: 'Xbox Joystick' }).click();
    await expect(page.getByTestId('hero-active-image')).toHaveAttribute('src', '/images/controller-xbox-modes.png');

    await page.keyboard.press('ArrowRight');
    await expect(tablist.getByRole('tab', { name: 'Hộp số chữ H' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('hero-active-image')).toHaveAttribute('src', '/images/controller-h-pattern.png');

    await tablist.getByRole('tab', { name: 'Receiver PC' }).click();
    await expect(page.getByTestId('hero-active-image')).toHaveAttribute('src', '/images/receiver-pc.png');

    const storySection = page.locator('#diem-noi-bat');
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      const section = document.querySelector('#diem-noi-bat');
      window.scrollTo(0, section?.getBoundingClientRect().top + window.scrollY - 68);
    });
    await page.waitForTimeout(700);
    if (browserName === 'chromium') {
      await storySection.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-desktop-bento.png') });
    }

    await page.locator('#tong-quan').getByRole('link', { name: 'Xem hướng dẫn' }).click();
    await expect(page).toHaveURL(/\/cam-nang\/\?chapter=driver-vigem-vjoy#thu-vien-cam-nang$/);
    await expect(page.locator('h1')).toContainText('Chọn đúng chủ đề');
    await expect(page.locator('#faq details')).toHaveCount(8);

    // Guide Hub renders 10 chapters + single active Reader panel
    const guideSection = page.locator('#thu-vien-cam-nang');
    await expect(guideSection.locator('article')).toHaveAttribute('id', 'guide-driver-vigem-vjoy');
    await guideSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);

    const cardButtons = guideSection.locator('button[aria-pressed]');
    await expect(cardButtons).toHaveCount(10);
    await expect(guideSection.locator('article')).toHaveCount(1);

    // Select Game chapter #7 ("ETS2 & ATS")
    await cardButtons.nth(6).click();
    await expect(guideSection.locator('article')).toContainText('Euro Truck Simulator 2');

    if (browserName === 'chromium') {
      await page.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-desktop-guide-1440.png'), fullPage: false });
    }

    // Filter by "Theo từng Game" -> 3 game setup chapters
    const catTabs = page.getByRole('tablist', { name: 'Lọc chuyên mục cẩm nang' });
    await catTabs.getByRole('tab', { name: 'Theo từng Game' }).click();
    await expect(cardButtons).toHaveCount(3);
    await expect(guideSection.locator('article')).toContainText('900°');

    // Search bar filter & empty reset
    await catTabs.getByRole('tab', { name: 'Tất cả' }).click();
    const searchInput = page.getByRole('searchbox', { name: /tìm kiếm trong cẩm nang/i });
    await searchInput.fill('Non-linearity');
    await expect(cardButtons).toHaveCount(2);

    await searchInput.fill('không_có_mục_này_xyz');
    await expect(cardButtons).toHaveCount(0);
    await guideSection.getByRole('button', { name: 'Xem toàn bộ cẩm nang' }).click();
    await expect(cardButtons).toHaveCount(10);

    // Interactive Floating Chatbot E2E
    const chatTrigger = page.getByRole('button', { name: /Hỏi cài đặt Game/i });
    await chatTrigger.click();
    const chatPanel = page.getByRole('dialog', { name: /Trợ lý tư vấn cài đặt theo từng Game/i });
    await expect(chatPanel).toBeVisible();

    // Quick chip click triggers /api/guide-chat and renders answer + deep link (allow real Gemini network latency)
    await chatPanel.getByRole('button', { name: /Forza Horizon/i }).click();
    await expect(chatPanel).toContainText(/XInput|ViGEmBus/i, { timeout: 25000 });

    // Type custom question for ETS2
    const chatInput = chatPanel.getByLabel(/Hỏi cách cài đặt game/i);
    await chatInput.fill('Cách cài đặt ETS2 900 độ');
    await chatPanel.getByRole('button', { name: 'Gửi' }).click();
    await expect(chatPanel).toContainText(/vJoy.*900°|900°.*vJoy|Euro Truck Simulator 2/i, { timeout: 25000 });

    if (browserName === 'chromium') {
      await page.screenshot({ path: path.join(artifactScreenshotsDir, 'v7-chatbot-open-1440.png'), fullPage: false });
    }

    // Jump from chatbot to the matched chapter
    await searchInput.fill('không_có_mục_này_xyz');
    await expect(cardButtons).toHaveCount(0);
    await chatPanel.getByRole('button', { name: /Xem chương Cẩm nang tương ứng/i }).last().click();
    await expect(searchInput).toHaveValue('');
    await expect(guideSection.locator('article')).toContainText('Euro Truck Simulator 2');

    // Escape closes Chatbot cleanly
    await page.keyboard.press('Escape');
    await expect(chatPanel).toBeHidden();
  });

  test('AC-14 & AC-15: Download state reacts to API error and verified stable fixture', async ({ page }) => {
    await page.route('**/api/releases/current', route => route.abort());
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('#tai-xuong')).toContainText('Chưa thể bật liên kết tải trực tiếp');
    await expect(page.locator('#tai-xuong a[download]')).toHaveCount(0);

    await page.unroute('**/api/releases/current');
    await page.route('**/api/releases/current', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'verified',
        approvedForWebsite: true,
        approvedAt: '2026-12-09T14:00:00.000Z',
        channel: 'stable',
        version: '1.0.6',
        publishedAt: '2026-12-09T13:50:00.000Z',
        releaseNotesUrl: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/v1.0.6',
        notes: ['Tối ưu giao diện điện thoại và tự cập nhật'],
        asset: {
          name: 'LAN Racing Wheel Receiver Setup 1.0.6.exe',
          url: 'https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.6.exe',
          sizeBytes: 151679080,
          os: 'windows',
          arch: 'x64',
          kind: 'installer',
          checksumChecked: true,
          checksumAlgorithm: 'sha512',
          checksum: 'b'.repeat(128)
        },
        requirements: {
          osLabel: 'Windows 10 / 11 (64-bit)',
          cpuLabel: 'x64',
          dependencies: ['ViGEmBus', 'vJoy'],
          testedConfigurations: ['Windows 11 x64 + ViGEmBus']
        }
      })
    }));
    await page.reload({ waitUntil: 'networkidle' });
    const dlLink = page.locator('#tai-xuong a[download]');
    await expect(dlLink).toBeVisible();
    await expect(page.locator('#tai-xuong')).toContainText('Bản ổn định (Stable)');
  });
});
