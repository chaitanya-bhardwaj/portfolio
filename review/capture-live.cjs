const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.EDGE_PATH });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        const response = await page.goto('https://chaitanya-bhardwaj-portfolio.purposefulcashew1.chatgpt.site/', { timeout: 12000 });
        if (!response.ok()) throw Error('HTTP ' + response.status());
        await page.getByRole('heading', {name: /Chaitanya Bhardwaj/}).first().waitFor({timeout: 4000});
        await page.screenshot({path: 'review/previews/live-' + width + '.png'});
        console.log('Captured live ' + width);
      } catch (error) {
        console.log('Live capture ' + width + ': ' + error.message);
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
