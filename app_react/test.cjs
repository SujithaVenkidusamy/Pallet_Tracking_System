const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('pageerror', err => {
    console.error('PAGE ERROR:', err.toString());
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.error('CONSOLE ERROR:', msg.text());
    }
  });

  try {
    await page.goto('http://localhost:5183/login', { waitUntil: 'networkidle0' });
    
    // Fill login
    await page.type('input[type="email"]', 'admin@pallet.com');
    await page.type('input[type="password"]', 'password');
    await page.click('button[type="submit"]');
    
    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    
    console.log('Logged in. Navigating to users page...');
    await page.goto('http://localhost:5183/masters/users', { waitUntil: 'networkidle0' });
    
    console.log('Page loaded. Waiting for 2 seconds to capture errors...');
    await page.waitForTimeout(2000);
    
  } catch (err) {
    console.error('SCRIPT ERROR:', err);
  } finally {
    await browser.close();
  }
})();
