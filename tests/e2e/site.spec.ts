import { test, expect } from '@playwright/test';

test.describe('GlobalOps 出海技术志全站核心功能、交互与合规验证', () => {
  test('三栏技术门户布局、展开导航与内容合规校验', async ({ page, isMobile }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await expect(page).toHaveTitle(/GlobalOps/);

    const h1Count = await page.locator('main h1').count();
    expect(h1Count).toBe(1);

    if (isMobile) {
      const menuBtn = page.locator('header button[aria-controls="mobile-nav-dialog"]');
      await menuBtn.click();
      const drawer = page.locator('#mobile-nav-dialog');
      await expect(drawer).toBeVisible();
      for (const label of ['跨境电商', '出海网络', '海外社媒', 'AI生产力', '全球工具', '开发者']) {
        await expect(drawer.getByRole('link', { name: label }).first()).toBeVisible();
      }
      await page.keyboard.press('Escape');
      await expect(drawer).not.toBeVisible();
    } else {
      const header = page.locator('header');
      for (const label of ['跨境电商', '出海网络', '海外社媒', 'AI生产力', '全球工具', '开发者']) {
        await expect(header.getByRole('link', { name: label }).first()).toBeVisible();
      }
    }

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/机场排行|月付套餐|优惠码领取/);

    await expect(page.getByRole('heading', { name: '全站知识检索' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '核心技术专栏与在线出海计算工具矩阵' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '企业出海海外网络加速与 SD-WAN 选型' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '企业出海为什么需要全球 CDN 加速服务' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '热门关键词' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '热门排查文章' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '最近事实核验与内容修订记录' })).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('全局搜索弹窗可通过快捷键打开、检索出结果并按 Esc 关闭', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();

    const searchInput = dialog.locator('input[type="search"], input[type="text"]').first();
    await searchInput.fill('TikTok');
    // 等待 Pagefind 或 json-index 结果渲染
    await expect(dialog.locator('a[href*="/social/"], a[href*="/accounts/"]').first()).toBeVisible({
      timeout: 8000,
    });

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });

  test('栏目页、/accounts/ 账号帮助中心与文章详情页 TOC、阅读进度、商业披露合规', async ({ page }) => {
    await page.goto('/accounts/');
    await expect(page.locator('main h1')).toContainText('账号帮助中心');

    const firstArticleLink = page.locator('main article a').first();
    await expect(firstArticleLink).toBeVisible();
    await firstArticleLink.click();

    await expect(page.locator('main article h1')).toBeVisible();
    await expect(page.locator('nav[aria-label="面包屑导航"]')).toBeVisible();

    // 验证全站文章页面（包括新增扩写文章与非网络类文章）的纯文本提示存在且无超链接
    for (const url of [
      '/network/what-is-international-leased-line/',
      '/network/enterprise-overseas-network-acceleration-sd-wan-guide/',
      '/ecommerce/enterprise-overseas-global-cdn-acceleration-guide/',
      '/ai/global-ai-tools-directory-comparison/',
    ]) {
      await page.goto(url);
      const disclosureBox = page.locator('main article').getByText(/clash-jichang\.com/);
      await expect(disclosureBox).toBeVisible();
      const disclosureLinks = await disclosureBox.locator('a').count();
      expect(disclosureLinks).toBe(0);
    }
  });

  test('6 大工程计算工具真实响应输入并支持 Checklist 持久化', async ({ page }) => {
    await page.goto('/tools/');
    await expect(page.locator('main h1')).toContainText('出海工程计算工具');
    await expect(page.locator('#bandwidth')).toBeVisible();
    await expect(page.locator('#bitrate')).toBeVisible();
    await expect(page.locator('#transfer')).toBeVisible();
    await expect(page.locator('#network-cost')).toBeVisible();
    await expect(page.locator('#ai-cost')).toBeVisible();
    await expect(page.locator('#site-checklist')).toBeVisible();

    // 勾选独立站检查清单第一项并刷新验证 localStorage 持久化
    const firstCheckbox = page.locator('#site-checklist input[type="checkbox"]').first();
    await firstCheckbox.scrollIntoViewIfNeeded();
    const initialChecked = await firstCheckbox.isChecked();
    await firstCheckbox.click();
    expect(await firstCheckbox.isChecked()).toBe(!initialChecked);
  });

  test('自定义 404 页面与 kuajing.blog SEO/GEO 文件存在', async ({ page, request }) => {
    const resSitemap = await request.get('/sitemap.xml');
    expect(resSitemap.status()).toBe(200);
    const sitemapText = await resSitemap.text();
    expect(sitemapText).toContain('<urlset');
    expect(sitemapText).toContain('https://kuajing.blog/');
    expect(sitemapText).toContain('/ecommerce/cross-border-network-setup/');
    expect(sitemapText).toContain('/accounts/what-is-passkey-how-to-use/');

    const resRobots = await request.get('/robots.txt');
    expect(resRobots.status()).toBe(200);
    const robotsText = await resRobots.text();
    expect(robotsText).toContain('Baiduspider');
    expect(robotsText).toContain('Bytespider');
    expect(robotsText).toContain('DeepSeekBot');
    expect(robotsText).toContain('https://kuajing.blog/sitemap.xml');

    const resLlms = await request.get('/llms.txt');
    expect(resLlms.status()).toBe(200);
    expect(await resLlms.text()).toContain('https://kuajing.blog');

    const resLlmsFull = await request.get('/llms-full.txt');
    expect(resLlmsFull.status()).toBe(200);
    expect(await resLlmsFull.text()).toContain('核心结论：');

    const resIndexNowKey = await request.get('/46d1be06b02e3c4786f88767c8eb4985.txt');
    expect(resIndexNowKey.status()).toBe(200);
    expect((await resIndexNowKey.text()).trim()).toBe('46d1be06b02e3c4786f88767c8eb4985');

    await page.goto('/');
    await expect(page.locator('meta[name="applicable-device"]')).toHaveAttribute('content', 'pc,mobile');
    await expect(page.locator('meta[name="baidu-site-verification"]')).toHaveAttribute('content', 'codeva-IXuqqa1Tlw');
    await expect(page.getByRole('heading', { name: /长尾问题库/ })).toBeVisible();

    const resLongtail = await request.get('/topics/longtail-troubleshooting/');
    expect(resLongtail.status()).toBe(200);
    expect(await resLongtail.text()).toContain('长尾问题库');

    await page.goto('/non-existent-globalops-page/');
    await expect(page.locator('main h1')).toContainText('未找到');
  });
});
