import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

// Run after npm run build. Chrome or Chromium must be installed.
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((candidate) => candidate && existsSync(candidate));
if (!chrome) throw new Error('Set CHROME_PATH to a Chrome, Edge or Chromium executable.');
if (!existsSync('.next/BUILD_ID')) throw new Error('Run npm run build first.');

const temp = await mkdtemp(path.join(os.tmpdir(), 'thread-district-test-'));
let server;
let browser;
let socket;
let serverLog = '';
let browserLog = '';
const exceptions = [];
const failedResponses = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(check, label, timeout = 30000) {
  const end = Date.now() + timeout;
  let lastError;
  while (Date.now() < end) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) { lastError = error; }
    await sleep(150);
  }
  throw new Error('Timed out: ' + label + (lastError ? ' — ' + lastError.message : ''));
}

async function freePort() {
  const listener = net.createServer();
  await new Promise((resolve) => listener.listen(0, '127.0.0.1', resolve));
  const port = listener.address().port;
  await new Promise((resolve) => listener.close(resolve));
  return port;
}

function connect(url) {
  return new Promise((resolve, reject) => {
    socket = new WebSocket(url);
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
}

let sequence = 0;
const pending = new Map();
function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
}
const click = (text, selector = 'button') => evaluate(
  '(() => { const el = [...document.querySelectorAll(' + JSON.stringify(selector) + ')].find(e => e.textContent.trim() === ' + JSON.stringify(text) + '); if (!el) throw Error("Element missing"); el.click(); return true; })()',
);
const fill = (selector, value) => evaluate(
  '(() => { const el = document.querySelector(' + JSON.stringify(selector) + '); if (!el) throw Error("Input missing"); const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(el, ' + JSON.stringify(value) + '); el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); return true; })()',
);
const hasText = (text) => evaluate('document.body.innerText.includes(' + JSON.stringify(text) + ')');
const clickSelector = (selector) => evaluate(
  '(() => { const el = document.querySelector(' + JSON.stringify(selector) + '); if (!el) throw Error("Element missing"); el.click(); return true; })()',
);

try {
  const port = await freePort();
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, ORDER_DATA_DIR: path.join(temp, 'data') }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', (chunk) => { serverLog = (serverLog + chunk).slice(-6000); });
  server.stderr.on('data', (chunk) => { serverLog = (serverLog + chunk).slice(-6000); });
  const base = 'http://127.0.0.1:' + port;
  await waitFor(async () => (await fetch(base)).ok, 'production server');
  const profile = path.join(temp, 'chrome');
  browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  browser.stderr.on('data', (chunk) => { browserLog += chunk; });
  const portFile = await waitFor(async () => {
    const contents = await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8');
    return Number(contents.split('\n')[0]);
  }, 'Chrome debugging port');
  const targets = await (await fetch('http://127.0.0.1:' + portFile + '/json/list')).json();
  await connect(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    } else if (message.method === 'Runtime.exceptionThrown') {
      exceptions.push(message.params.exceptionDetails.text + ': ' + (message.params.exceptionDetails.exception?.description || ''));
    } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      exceptions.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    } else if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) {
      failedResponses.push(message.params.response.status + ' ' + message.params.response.url);
    }
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: base });
  await waitFor(() => evaluate('!!document.querySelector(".banner-stage #hero-title")'), 'homepage banner');
  await waitFor(() => evaluate('!!document.querySelector(".banner-art")?.complete && document.querySelector(".banner-art").naturalWidth > 0'), 'loaded hero image');
  await sleep(1200);
  if (process.env.LANDING_SCREENSHOT) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(process.env.LANDING_SCREENSHOT, Buffer.from(shot.data, 'base64'));
  }
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'mobile overflow');
  await waitFor(() => evaluate('!!document.querySelector(".tarrow .stage.ready")'), 'Tarrow images');
  assert.equal(await evaluate('!document.querySelector(".tarrow .stage header, .tarrow .stage h1, .tarrow .stage .tool")'), true, 'clean apparel stage');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await sleep(200);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth && getComputedStyle(document.querySelector(".tarrow .app")).position !== "fixed"'), true, 'Tarrow layout at ' + width);
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  if (process.env.TARROW_SCREENSHOT) {
    await evaluate('document.querySelector(".tarrow").scrollIntoView({ block: "start", behavior: "instant" })');
    await sleep(500);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(process.env.TARROW_SCREENSHOT, Buffer.from(shot.data, 'base64'));
  }
  await clickSelector('.tarrow .add');
  await waitFor(() => evaluate('document.querySelector(".enquiry-form textarea[name=details]").value.includes("style.")'), 'style enquiry prefill');
  assert.equal(await evaluate('document.querySelectorAll(".fabric-ticker .sr-only li").length === 19'), true, 'fabric names');
  assert.equal(await evaluate('document.querySelector(".banner-hero").nextElementSibling.id === "fabrics"'), true, 'ticker below hero');
  await clickSelector('.fabric-ticker-toggle');
  assert.equal(await evaluate('!!document.querySelector(".fabric-ticker.is-paused")'), true, 'ticker pauses');
  await clickSelector('.fabric-ticker-toggle');
  assert.equal(await evaluate('!document.querySelector(".fabric-ticker.is-paused")'), true, 'ticker resumes');
  assert.equal(await evaluate('!document.querySelector(".banner-stage button, .banner-toolbar, .banner-backdrop")'), true, 'clean banner');
  assert.equal(await evaluate('!!document.querySelector(".banner-art[src]") && !!document.querySelector(".highlights-grid")'), true, 'banner and capabilities');
  assert.equal(await evaluate('(() => { const title = document.querySelector("#arrivals .section-heading h2").getBoundingClientRect(); const button = document.querySelector("#arrivals .arrival-button").getBoundingClientRect(); return button.height >= 44 && Math.abs((title.top + title.bottom) / 2 - (button.top + button.bottom) / 2) < 3; })()'), true, 'mobile arrivals button alignment');
    await clickSelector('#audience-tab-Women');
    assert.equal(await evaluate('document.querySelector("#audience-tab-Women").getAttribute("aria-selected") === "true" && document.querySelector("#audience-products").textContent.includes("Pink Sleeveless Tee")'), true, 'women collection');
    await clickSelector('#audience-tab-Kids');
    assert.equal(await evaluate('document.querySelectorAll("#audience-products .product-card").length === 2 && document.querySelector("#audience-products").textContent.includes("Blue Junior Sports Jersey")'), true, 'kids collection');
    await clickSelector('#audience-tab-Men');
    assert.equal(await evaluate('document.querySelector("#audience-products").textContent.includes("Black Track Pants")'), true, 'men collection');
    assert.equal(await hasText('From request to delivery'), true, 'process section');
    assert.equal(await evaluate('document.querySelector("#categories").nextElementSibling.id === "fabric-gallery"'), true, 'fabric gallery follows categories');
    await click('Mesh', '.fabric-gallery-filters button');
    assert.equal(await evaluate('document.querySelectorAll(".fabric-gallery-card").length === 2 && !!document.querySelector(".fabric-gallery-image img")'), true, 'mesh fabric gallery');
    await click('All fabrics', '.fabric-gallery-filters button');
    await click('View all fabrics', '.fabric-gallery-more');
    assert.equal(await evaluate('document.querySelectorAll(".fabric-gallery-card").length === 17'), true, 'all fabric images');
  assert.equal(await hasText('Frequently asked questions'), true, 'FAQ section');
  await fill('.enquiry-form input[name="name"]', 'Test Customer');
  await fill('.enquiry-form input[name="phone"]', '8608676362');
  await evaluate('document.querySelector(".enquiry-form [role=combobox]").dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }))');
  await waitFor(() => evaluate('!!document.querySelector(\'[role="option"][data-value="Hoodies"]\')'), 'category options');
  await clickSelector('[role="option"][data-value="Hoodies"]');
  await fill('.enquiry-form textarea[name="details"]', 'Twenty custom hoodies');
  await click('Send request');
  await waitFor(() => hasText('Request received'), 'enquiry confirmation');
  const enquiries = (await readFile(path.join(temp, 'data', 'requests.jsonl'), 'utf8')).trim().split('\n');
  assert.equal(enquiries.length, 1, 'one enquiry saved');
  assert.equal(await evaluate('!!(document.querySelector("#arrivals").compareDocumentPosition(document.querySelector(".highlights-section")) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(document.querySelector(".highlights-section").compareDocumentPosition(document.querySelector("#categories")) & Node.DOCUMENT_POSITION_FOLLOWING)'), true, 'manufacturing section order');
  assert.equal(await evaluate('!document.querySelector(".callback-section, .reviews-section")'), true, 'removed sections');
  await evaluate('document.querySelector("[aria-label=\\"Open navigation menu\\"]").click()');
  await waitFor(() => hasText('Explore categories'), 'mobile menu');
  assert.equal(await evaluate('!document.querySelector(".panel-menu svg")'), true, 'mobile menu has no arrows');
  await clickSelector('button[aria-label="Close panel"]');
  await clickSelector('button[aria-label="Search"]');
  await waitFor(() => hasText('Search clothing'), 'search panel');
  await fill('input[name="search"]', 'hoodie');
  await waitFor(() => evaluate('document.querySelectorAll(".panel-item").length === 2'), 'search filtering');
  await clickSelector('button[aria-label="Close panel"]');

  await clickSelector('a[href="/products/grey-hoodie"]');
  await waitFor(() => evaluate('location.pathname === "/products/grey-hoodie" && !!document.querySelector("#size-guide")'), 'product page');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'product mobile overflow');
  await click('Bulk orders');
  await waitFor(() => hasText('Bulk order request'), 'bulk order drawer');
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".store-panel")).backgroundColor === "rgb(255, 255, 255)"'), true, 'opaque bulk drawer');
  if (process.env.BULK_SCREENSHOT) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(process.env.BULK_SCREENSHOT, Buffer.from(shot.data, 'base64'));
  }
  await fill('.bulk-order-form input[name="name"]', 'Test Customer');
  await fill('.bulk-order-form input[name="phone"]', '8608676362');
  await fill('.bulk-order-form input[name="email"]', 'test@example.com');
  await fill('.bulk-order-form input[name="quantity"]', '40');
  await fill('.bulk-order-form textarea[name="sizes"]', 'M 20, L 20');
  await fill('.bulk-order-form textarea[name="delivery"]', 'Test City 600001');
  await click('Send bulk order request');
  await waitFor(() => hasText('Bulk request received'), 'bulk request confirmation');
  const bulkLines = (await readFile(path.join(temp, 'data', 'bulk-orders.jsonl'), 'utf8')).trim().split('\n');
  assert.equal(bulkLines.length, 1, 'one bulk request saved');
  assert.equal(JSON.parse(bulkLines[0]).productId, 'grey-hoodie', 'bulk request product');
  await clickSelector('button[aria-label="Close panel"]');
  await fill('#body-measurement', '98');
  await click('Calculate size');
  await waitFor(() => hasText('Suggested size: M'), 'size calculator');
  await click('Add suggested size to bag');
  await waitFor(() => hasText('Your shopping bag'), 'bag');
  await click('Continue to checkout');
  await waitFor(() => hasText('Delivery details'), 'checkout');
  await fill('input[name="name"]', 'Test Customer');
  await fill('input[name="phone"]', '1234567890');
  await fill('textarea[name="address"]', 'Test Address');
  await fill('input[name="city"]', 'Test City');
  await fill('input[name="postal"]', '123456');
  await click('Place order');
  await waitFor(() => hasText('Order placed'), 'order confirmation');
  const orderLines = (await readFile(path.join(temp, 'data', 'orders.jsonl'), 'utf8')).trim().split('\n');
  assert.equal(orderLines.length, 1, 'one order saved');
  assert.equal(JSON.parse(orderLines[0]).total, 1299, 'server-calculated total');
  await clickSelector('button[aria-label="Close panel"]');

  await click('Request customization');
  await fill('.custom-form input[name="name"]', 'Test Customer');
  await fill('.custom-form input[name="email"]', 'test@example.com');
  await fill('.custom-form input[name="quantity"]', '20');
  await fill('.custom-form textarea[name="details"]', 'Test logo and 300 GSM');
  await click('Submit request');
  await waitFor(() => hasText('Your customization request has been saved.'), 'customization confirmation');
  const requests = (await readFile(path.join(temp, 'data', 'customizations.jsonl'), 'utf8')).trim().split('\n');
  assert.equal(requests.length, 1, 'one customization saved');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'desktop overflow');
  await clickSelector('.related-products .photo-link');
  await waitFor(() => evaluate('location.pathname !== "/products/grey-hoodie" && !!document.querySelector(".detail-purchase h1")'), 'related product');
  assert.deepEqual(exceptions, [], 'browser runtime exceptions');
  assert.deepEqual(failedResponses, [], 'failed browser responses');
  const invalid = await fetch(base + '/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(invalid.status, 400, 'invalid order rejected');
  console.log('Smoke test passed: banners, enquiry, navigation, search, sizing, checkout, customization and responsive layout.');
} catch (error) {
  console.error(error);
  if (exceptions.length) console.error('Browser exceptions:', exceptions);
  if (serverLog) console.error('Server log:', serverLog);
  if (browserLog) console.error('Browser log:', browserLog.slice(-1500));
  process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try { await Promise.race([send('Browser.close'), sleep(1000)]); } catch { /* Browser may close first. */ }
    socket.close();
  }
  browser?.kill();
  server?.kill();
  await sleep(500);
  const tempRoot = path.resolve(os.tmpdir());
  if (path.dirname(path.resolve(temp)) !== tempRoot || !path.basename(temp).startsWith('thread-district-test-')) {
    throw new Error('Refusing to remove an unexpected temporary directory.');
  }
  await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {
    console.warn('Could not remove temporary test directory:', temp);
  });
}
