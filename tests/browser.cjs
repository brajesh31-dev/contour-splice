const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../site');
const types = {
  '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml'
};
const server = http.createServer((req, res) => {
  let route = new URL(req.url, 'http://localhost').pathname;
  if (route.startsWith('/contour-splice/')) route = route.slice('/contour-splice'.length);
  let file = path.resolve(root, '.' + (route === '/' ? '/index.html' : route));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file = path.join(root, '404.html');
    res.statusCode = 404;
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'text/plain');
  res.end(fs.readFileSync(file));
});

async function exercise(browser, url, width, reducedMotion) {
  const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state: 'visible'});
  assert.equal(await page.locator('#original-count').textContent(), '13');
  assert.equal(await page.locator('#recursive-count').textContent(), '9');
  assert.equal(await page.locator('#optimal-count').textContent(), '8');
  assert.match(await page.locator('#optimal-detail').textContent(), /3\.536/);
  assert.equal(await page.locator('#anchor-0').isDisabled(), true);
  assert.equal(await page.locator('#anchor-12').isDisabled(), true);

  await page.locator('#method').selectOption('optimal');
  assert.equal(await page.locator('.retained-point').count(), 8);
  await page.locator('#anchor-6').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#anchor-6').isChecked(), true);
  assert.equal(await page.locator('#anchor-6').evaluate(e => e === document.activeElement), true);
  assert.equal(await page.locator('#optimal-count').textContent(), '9');
  assert.equal(await page.locator('.pinned-point').count(), 1);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#optimal-count').textContent(), '8');
  await page.locator('#original').uncheck();
  assert.equal(await page.locator('.original-line').count(), 0);
  await page.locator('#original').check();
  assert.equal(await page.locator('.original-line').count(), 1);

  await page.locator('#tolerance').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#tolerance-value').textContent(), '0');
  assert.equal(await page.locator('#optimal-count').textContent(), '13');
  await page.locator('#filter').selectOption('removed');
  assert.equal(await page.locator('#empty').isVisible(), true);
  await page.locator('#scenario').selectOption('line');
  assert.equal(await page.locator('#optimal-count').textContent(), '2');
  assert.match(await page.locator('#optimal-detail').textContent(), /Max error 0\.000/);
  await page.locator('#anchor-2').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#optimal-count').textContent(), '3');
  await page.locator('#reset').click();
  assert.equal(await page.locator('#optimal-count').textContent(), '2');
  await page.locator('#scenario').selectOption('step');
  await page.locator('#tolerance').focus();
  for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#tolerance-value').textContent(), '9');
  assert.equal(await page.locator('#recursive-count').textContent(), '6');
  assert.equal(await page.locator('#optimal-count').textContent(), '4');
  await page.locator('#filter').selectOption('retained');
  assert.equal(await page.locator('#rows tr').count(), 4);

  const overflow = await page.evaluate(() => {
    const offenders = [...document.querySelectorAll('body *')]
      .filter(e => !e.closest('.table') && e.getBoundingClientRect().width > 0 &&
        e.getBoundingClientRect().right > innerWidth + 1)
      .map(e => [e.tagName, e.id, e.getBoundingClientRect().right]);
    return {width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth, offenders};
  });
  assert.ok(overflow.scroll <= overflow.width + 1, JSON.stringify(overflow));
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', width, reducedMotion);
}

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/contour-splice/';
  let browser;
  try {
    if (!process.env.CHROMIUM_PATH) throw Error('CHROMIUM_PATH required');
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, headless: true});
    for (const width of [1280, 768, 390, 320]) {
      for (const motion of ['reduce', 'no-preference']) {
        await exercise(browser, url, width, motion);
      }
    }
    const page = await browser.newPage();
    await page.route('**/scenarios.json', route => route.fulfill({status: 503, body: 'unavailable'}));
    await page.goto(url);
    await page.locator('#failure').waitFor({state: 'visible'});
    await page.unroute('**/scenarios.json');
    await page.locator('#retry').click();
    await page.locator('#lab').waitFor({state: 'visible'});
    assert.equal((await page.goto(url + 'missing')).status(), 404);
    assert.match(await page.title(), /Stroke not found/);
    await page.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
