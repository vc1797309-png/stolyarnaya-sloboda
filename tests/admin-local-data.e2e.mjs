import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let server;
let port;
let serverOutput = '';

async function freePort() {
  const socket = net.createServer();
  await new Promise((resolvePromise, reject) => {
    socket.once('error', reject);
    socket.listen(0, '127.0.0.1', resolvePromise);
  });
  const result = socket.address().port;
  await new Promise((resolvePromise, reject) => socket.close((error) => error ? reject(error) : resolvePromise()));
  return result;
}

function stop(process) {
  if (!process?.pid || process.exitCode !== null) return;
  try { globalThis.process.kill(-process.pid, 'SIGTERM'); } catch { process.kill('SIGTERM'); }
}

async function chromiumPath() {
  const options = [process.env.CHROMIUM_BIN, '/repl/tools/bin/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter(Boolean);
  for (const option of options) {
    try { await access(option); return option; } catch { /* use next installed browser */ }
  }
  throw new Error('Chromium не найден. Укажите путь через CHROMIUM_BIN.');
}

before(async () => {
  port = await freePort();
  server = spawn('pnpm', ['exec', 'vite', '--config', 'vite.config.ts', '--host', '127.0.0.1'], {
    cwd: projectDir,
    env: { ...process.env, PORT: String(port), BASE_PATH: '/' },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-4000); });
  server.stderr.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-4000); });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Vite завершился:\n${serverOutput}`);
    try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) return; } catch { /* starting */ }
    await delay(150);
  }
  throw new Error(`Vite не запустился:\n${serverOutput}`);
});

after(async () => {
  stop(server);
  if (server?.pid && server.exitCode === null) await Promise.race([once(server, 'exit'), delay(1500)]);
});

async function openPage() {
  const chrome = await chromiumPath();
  const debugPort = await freePort();
  const profile = await mkdtemp(resolve(tmpdir(), 'sloboda-e2e-'));
  const browser = spawn(chrome, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
    '--disable-background-networking', '--no-first-run',
    `--remote-debugging-port=${debugPort}`, '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${profile}`, `http://127.0.0.1:${port}/admin`,
  ], { detached: true, stdio: 'ignore' });
  let target;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const pages = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((response) => response.json());
      target = pages.find((page) => page.type === 'page' && page.webSocketDebuggerUrl);
      if (target) break;
    } catch { /* Chromium is starting */ }
    if (browser.exitCode !== null) throw new Error(`Chromium завершился с кодом ${browser.exitCode}.`);
    await delay(100);
  }
  if (!target) throw new Error('Не удалось открыть вкладку Chromium.');

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let id = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const callbacks = pending.get(message.id);
    if (!callbacks) return;
    pending.delete(message.id);
    if (message.error) callbacks.reject(new Error(message.error.message));
    else callbacks.resolve(message.result);
  });
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const call = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const commandId = ++id;
    pending.set(commandId, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
  const evaluate = async (expression) => {
    const response = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result?.value;
  };
  const waitFor = async (expression, label, timeoutMs = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await evaluate(expression)) return;
      await delay(100);
    }
    throw new Error(`Ожидание не выполнено: ${label}`);
  };
  const click = async (selector) => {
    await waitFor(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, selector);
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  };
  const fill = async (selector, value) => {
    const result = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      const setter = element && Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
      if (!setter) return false;
      setter.call(element, ${JSON.stringify(value)});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    assert.equal(result, true, `Поле недоступно: ${selector}`);
  };
  const text = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ''`);
  const navigate = async (route, selector) => {
    await call('Page.navigate', { url: `http://127.0.0.1:${port}${route}` });
    await waitFor('document.readyState === "complete"', `страница ${route}`);
    if (selector) await waitFor(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, selector);
  };
  const close = async () => {
    try { socket.close(); } catch { /* closed */ }
    stop(browser);
    if (browser.pid && browser.exitCode === null) await Promise.race([once(browser, 'exit'), delay(2000)]);
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  await call('Runtime.enable');
  await call('Page.enable');
  return { evaluate, waitFor, click, fill, text, navigate, close };
}

function injectFile(inputTestId, content, filename, mimeType) {
  return `(() => {
    const input = document.querySelector('[data-testid="${inputTestId}"]');
    const file = new File([${JSON.stringify(content)}], ${JSON.stringify(filename)}, { type: ${JSON.stringify(mimeType)} });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`;
}

test('admin uploads persistent product photos and validates backup restore without overwriting', { timeout: 120000 }, async () => {
  const page = await openPage();
  try {
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"input-admin-password\\"]"))', 'вход в панель');
    const createdAt = new Date().toISOString();
    const existingOrder = {
      number: 'TEST-ORDER-EXISTING',
      items: [{ name: 'Чаша «Река»', slug: 'chasha-reka', maker: 'Анна Рощина', price: 4200, quantity: 1, subtotal: 4200 }],
      subtotal: 4200, discount: 0, shipping: 250, total: 4450,
      customerName: 'Тестовый покупатель', phone: '+7 913 000-00-00', deliveryMode: 'delivery', district: 'Центр',
      status: 'Новый', timestamp: createdAt,
    };
    const existingRequest = {
      ref: 'TEST-REQUEST-EXISTING', createdAt, form: { name: 'Существующая заявка', phone: '+7 913 111-11-11', type: 'Столик', wood: 'дуб' },
      estimate: 10000, status: 'new',
    };
    await page.evaluate(`(() => {
      localStorage.clear();
      localStorage.setItem('sloboda-orders', ${JSON.stringify(JSON.stringify([existingOrder]))});
      localStorage.setItem('sloboda-custom-requests', ${JSON.stringify(JSON.stringify([existingRequest]))});
      window.dispatchEvent(new Event('sloboda-storage'));
    })()`);
    await page.fill('[data-testid="input-admin-password"]', 'masterok');
    await page.click('[data-testid="button-admin-login"]');
    await page.waitFor('document.body.innerText.includes("Панель мастерской")', 'открытие панели');

    await page.evaluate(`(() => {
      const original = URL.createObjectURL.bind(URL);
      URL.createObjectURL = (blob) => { window.__exportedBackupBlob = blob; return original(blob); };
    })()`);
    await page.click('[data-testid="button-backup-export"]');
    await page.waitFor('Boolean(window.__exportedBackupBlob)', 'экспорт резервной копии');
    const exported = JSON.parse(await page.evaluate('window.__exportedBackupBlob.text()'));
    assert.equal(exported.format, 'stolyarnaya-sloboda-local-backup');
    assert.equal(exported.version, 1);
    assert.equal(exported.orders[0].number, existingOrder.number);
    assert.equal(exported.requests[0].ref, existingRequest.ref);
    assert.equal(exported.orders[0].phone, '••••0000', 'Экспорт показывает только четыре последних цифры телефона');
    assert.equal(exported.requests[0].form.phone, '••••1111', 'Телефон заявки тоже маскируется');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("sloboda-orders") || "[]")[0].phone'), existingOrder.phone, 'Экспорт не должен менять исходные локальные данные');

    const backup = {
      format: 'stolyarnaya-sloboda-local-backup',
      version: 1,
      exportedAt: createdAt,
      orders: [
        { ...existingOrder, total: 1 },
        { ...existingOrder, number: 'TEST-ORDER-NEW', customerName: 'Новый заказ' },
      ],
      requests: [
        { ...existingRequest, form: { ...existingRequest.form, name: 'Не заменять' } },
        { ...existingRequest, ref: 'TEST-REQUEST-NEW', form: { ...existingRequest.form, name: 'Новая заявка' } },
      ],
    };
    await page.evaluate(injectFile('input-backup-import', JSON.stringify(backup), 'valid-backup.json', 'application/json'));
    await page.waitFor('JSON.parse(localStorage.getItem("sloboda-orders") || "[]").length === 2', 'импорт новых заказов');
    let orders = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-orders") || "[]")');
    let requests = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-custom-requests") || "[]")');
    assert.equal(orders.find((order) => order.number === existingOrder.number).total, existingOrder.total, 'Совпадающий заказ не должен перезаписываться');
    assert.ok(orders.some((order) => order.number === 'TEST-ORDER-NEW'));
    assert.equal(requests.find((request) => request.ref === existingRequest.ref).form.name, existingRequest.form.name, 'Совпадающая заявка не должна перезаписываться');
    assert.ok(requests.some((request) => request.ref === 'TEST-REQUEST-NEW'));

    await page.evaluate(injectFile('input-backup-import', JSON.stringify({ format: 'wrong', version: 1, orders: [], requests: [] }), 'invalid-backup.json', 'application/json'));
    await page.waitFor('document.body.innerText.includes("Импорт не выполнен")', 'отклонение неверного файла');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("sloboda-orders") || "[]").length'), 2, 'Неверный файл не должен менять записи');

    const largeFile = `new File([new Uint8Array(${8 * 1024 * 1024 + 1})], "large.jpg", { type: "image/jpeg" })`;
    await page.evaluate(`(() => {
      const input = document.querySelector('[data-testid="input-new-product-photo"]');
      const transfer = new DataTransfer();
      transfer.items.add(${largeFile});
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await page.waitFor('document.body.innerText.includes("Файл больше 8 МБ")', 'сообщение о слишком большом фото');

    const validPhoto = await page.evaluate(`new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 32; canvas.height = 24;
      const context = canvas.getContext('2d');
      context.fillStyle = '#8b5e3c'; context.fillRect(0, 0, 32, 24);
      canvas.toBlob((blob) => resolve(blob.arrayBuffer().then((buffer) => Array.from(new Uint8Array(buffer)))), 'image/png');
    })`);
    await page.evaluate(`(() => {
      const input = document.querySelector('[data-testid="input-new-product-photo"]');
      const file = new File([new Uint8Array(${JSON.stringify(validPhoto)})], 'product.png', { type: 'image/png' });
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"img-new-product-photo-preview\\"]"))', 'предпросмотр фото');

    await page.fill('[data-testid="input-new-product-name"]', 'Фотодоска тест');
    await page.fill('[data-testid="input-new-product-price"]', '4200');
    await page.click('[data-testid="button-add-product"]');
    await page.waitFor('JSON.parse(localStorage.getItem("sloboda-added-products") || "[]").length === 1', 'сохранение изделия с фото');
    const product = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-added-products") || "[]")[0]');
    assert.ok(product.images[0].startsWith('data:image/jpeg;base64,'));
    assert.ok(product.images[0].length < 1_000_000, 'Сжатое изображение должно оставаться компактным');

    await page.navigate('/catalog', '[data-testid="input-catalog-search"]');
    await page.fill('[data-testid="input-catalog-search"]', product.name);
    await page.waitFor(`Boolean(document.querySelector('[data-testid="link-product-${product.slug}"]'))`, 'новое изделие в каталоге');
    const imageSource = await page.evaluate(`document.querySelector('[data-testid="link-product-${product.slug}"] img')?.src ?? ''`);
    assert.ok(imageSource.startsWith('data:image/jpeg;base64,'), 'Каталог должен показывать загруженное фото');
    await page.navigate(`/product/${product.slug}`);
    await page.waitFor(`document.body.innerText.includes(${JSON.stringify(product.name)})`, 'страница изделия');
    const detailImages = await page.evaluate(`Array.from(document.querySelectorAll('img')).map((image) => image.src)`);
    assert.ok(detailImages.some((source) => source.startsWith('data:image/jpeg;base64,')), 'Фото должно сохраняться после перехода на карточку изделия');

    orders = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-orders") || "[]")');
    requests = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-custom-requests") || "[]")');
    assert.equal(orders.length, 2);
    assert.equal(requests.length, 2);
  } finally {
    await page.close();
  }
});

test('checkout saves an order and the custom-order wizard saves a request', { timeout: 120000 }, async () => {
  const page = await openPage();
  try {
    await page.navigate('/product/taburet-liniya', '[data-testid="button-add-to-cart"]');
    await page.click('[data-testid="button-add-to-cart"]');
    await page.waitFor('JSON.parse(localStorage.getItem("sloboda-cart") || "[]").length === 1', 'добавление изделия в корзину');

    await page.navigate('/cart', '[data-testid="link-cart-checkout"]');
    await page.click('[data-testid="link-cart-checkout"]');
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"input-checkout-name\\"]"))', 'форма оформления заказа');
    assert.equal(await page.evaluate('document.querySelector("[data-testid=\\"input-checkout-name\\"]")?.value'), 'Иван П.');
    assert.equal(await page.evaluate('document.querySelector("[data-testid=\\"input-checkout-phone\\"]")?.value'), '+7 900 000-00-00');
    await page.click('[data-testid="button-submit-order"]');
    await page.waitFor('document.body.innerText.includes("Заказ записан")', 'подтверждение заказа');

    const orders = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-orders") || "[]")');
    assert.equal(orders.length, 1);
    assert.equal(orders[0].customerName, 'Иван П.');
    assert.equal(orders[0].phone, '+7 900 000-00-00');
    assert.ok(orders[0].number, 'Заказ должен получить номер');

    await page.navigate('/custom-order', '[data-testid="button-step-next"]');
    assert.match(await page.text('[data-testid="text-live-estimate"]'), /\d[\d\s]* ₽/, 'Оценка видна в сводке до первого перехода');
    for (const nextStep of ['Выбираем дерево', 'Размер и отделка', 'Детали', 'Оценка', 'Контакты']) {
      await page.click('[data-testid="button-step-next"]');
      await page.waitFor(`document.body.innerText.includes(${JSON.stringify(nextStep)})`, `шаг заявки «${nextStep}»`);
      assert.match(await page.text('[data-testid="text-live-estimate"]'), /\d[\d\s]* ₽/, `Оценка остаётся видна на шаге «${nextStep}»`);
    }
    assert.equal(await page.evaluate('document.querySelector("[data-testid=\\"input-name\\"]")?.value'), 'Иван П.');
    assert.equal(await page.evaluate('document.querySelector("[data-testid=\\"input-phone\\"]")?.value'), '+7 900 000-00-00');
    await page.click('[data-testid="button-step-next"]');
    await page.waitFor('document.body.innerText.includes("Заявка сохранена")', 'подтверждение заявки на изделие');

    const requests = await page.evaluate('JSON.parse(localStorage.getItem("sloboda-custom-requests") || "[]")');
    assert.equal(requests.length, 1);
    assert.equal(requests[0].form.name, 'Иван П.');
    assert.equal(requests[0].form.phone, '+7 900 000-00-00');
    assert.ok(requests[0].ref, 'Заявка должна получить номер');
  } finally {
    await page.close();
  }
});

test('empty admin dashboard creates four safe demo records', { timeout: 120000 }, async () => {
  const page = await openPage();
  try {
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"input-admin-password\\"]"))', 'вход в панель');
    await page.evaluate('localStorage.clear(); location.reload()');
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"input-admin-password\\"]"))', 'чистая панель');
    await page.fill('[data-testid="input-admin-password"]', 'masterok');
    await page.click('[data-testid="button-admin-login"]');
    await page.waitFor('Boolean(document.querySelector("[data-testid=\\"empty-admin-dashboard\\"]"))', 'приветственный экран');
    assert.ok((await page.text('[data-testid="empty-admin-dashboard"]')).includes('Здесь появятся заказы после первых покупок в демо-режиме'));
    assert.equal(await page.evaluate('Boolean(document.querySelector("[data-testid^=\\"metric-\\"]"))'), false, 'Пустой экран не показывает нулевые метрики');

    await page.click('[data-testid="button-create-demo-data"]');
    await page.waitFor('JSON.parse(localStorage.getItem("sloboda-orders") || "[]").length === 2 && JSON.parse(localStorage.getItem("sloboda-custom-requests") || "[]").length === 2', 'создание заказов и заявок');
    const { orders, requests } = await page.evaluate(`({
      orders: JSON.parse(localStorage.getItem('sloboda-orders') || '[]'),
      requests: JSON.parse(localStorage.getItem('sloboda-custom-requests') || '[]')
    })`);
    assert.equal(orders.length + requests.length, 4);
    assert.ok([...orders, ...requests].every((record) => record.customerName === 'Иван П.' || record.form?.name === 'Иван П.'));
    assert.ok([...orders, ...requests].every((record) => record.phone === '+7 900 000-00-00' || record.form?.phone === '+7 900 000-00-00'));
    assert.equal(await page.evaluate('Boolean(document.querySelector("[data-testid=\\"empty-admin-dashboard\\"]"))'), false);
    assert.ok((await page.text('main')).includes('2 заказа'));
    assert.ok((await page.text('main')).includes('2 заявки'));
  } finally {
    await page.close();
  }
});

test('catalog, maker, product, journal and Omsk map pages show complete demo content', { timeout: 120000 }, async () => {
  const page = await openPage();
  try {
    await page.navigate('/', '[data-testid="workshop-map"]');
    const map = await page.evaluate(`(() => {
      const iframe = document.querySelector('[data-testid="workshop-map"] iframe');
      return { width: iframe?.getBoundingClientRect().width ?? 0, src: iframe?.src ?? '' };
    })()`);
    assert.ok(map.width > 0, 'Карта должна растягиваться на ширину контейнера');
    assert.ok(map.src.includes('pt=73.3682'), 'В URL карты должна передаваться условная метка Омска');
    assert.equal(await page.evaluate('document.querySelectorAll("[data-testid=\\"category-navigation-arrow\\"]").length'), 8);

    await page.navigate('/masters', '[data-testid^="card-maker-"]');
    const makerCards = await page.evaluate('[...document.querySelectorAll("[data-testid^=\\"card-maker-\\"]")].map((card) => card.innerText)');
    assert.equal(makerCards.length, 5);
    assert.ok(makerCards.every((card) => /В мастерской \d+ лет/.test(card)), 'У каждого мастера указан стаж числом');

    await page.navigate('/product/chasha-reka', '[data-testid="product-specifications"]');
    const product = await page.text('main');
    for (const detail of ['Порода дерева', 'Размеры', 'Вес', 'Покрытие', 'О породе дерева', 'Уход за изделием', 'История мастера', 'Рядом по духу']) {
      assert.ok(product.includes(detail), `В карточке изделия должен быть блок «${detail}»`);
    }
    assert.ok(await page.evaluate('Boolean(document.querySelector("[data-testid=\\"maker-stamp\\"]"))'));

    await page.navigate('/category/posuda', '[data-testid="text-catalog-count"]');
    assert.ok((await page.text('[data-testid="text-catalog-count"]')).includes('5 изделий'));
    await page.navigate('/catalog?q=Чаша', '[data-testid="text-catalog-count"]');
    assert.ok((await page.text('[data-testid="text-catalog-count"]')).includes('2 изделия'));
    await page.navigate('/catalog?q=Лис%20Кузя', '[data-testid="text-catalog-count"]');
    assert.ok((await page.text('[data-testid="text-catalog-count"]')).includes('1 изделие'));
    await page.navigate('/catalog?q=никакого-изделия', '[data-testid="text-catalog-count"]');
    assert.ok((await page.text('[data-testid="text-catalog-count"]')).includes('0 изделий'));

    await page.navigate('/blog', '[data-testid^="link-blog-read-"]');
    const dates = await page.evaluate('[...document.querySelectorAll("main article time")].map((date) => date.dateTime)');
    assert.equal(dates.length, 4);
    assert.ok(dates.every((date) => date >= '2025-12-01' && date <= '2026-12-31'));
    assert.deepEqual(dates, [...dates].sort((a, b) => b.localeCompare(a)), 'Статьи должны идти от новых к старым');
    const readLinkBottoms = await page.evaluate(`[...document.querySelectorAll('[data-testid^="link-blog-read-"]')].slice(1, 3).map((link) => link.getBoundingClientRect().bottom)`);
    assert.ok(Math.abs(readLinkBottoms[0] - readLinkBottoms[1]) < 2, 'Ссылки в одной строке карточек должны быть выровнены');

    await page.navigate('/reviews', '[data-testid="text-review-count"]');
    assert.ok((await page.text('[data-testid="text-review-count"]')).includes('3 отзыва'));
  } finally {
    await page.close();
  }
});
