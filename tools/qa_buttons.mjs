/* 버튼 전수 검사 — 화면마다 보이는 단추를 하나씩 눌러, 아무 반응이 없는 단추를 찾는다.
   반응 = 화면 내용 변화, 저장값 변화, 파일 선택창·새 창·대화상자·내려받기. 누르는 물결은 반응으로 치지 않는다. */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); const f = join(root, p === '/' ? 'index.html' : p), b = await readFile(f); r.writeHead(200, { 'content-type': mime[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await context.route('**/functions/v1/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"maintenance":false,"force_update":false}' }));
const page = await context.newPage(); page.setDefaultTimeout(8000);
const errors = []; page.on('pageerror', e => errors.push(String(e)));
let outside = 0; for (const ev of ['filechooser', 'popup', 'dialog', 'download']) page.on(ev, x => { outside++; if (ev === 'dialog') x.dismiss().catch(() => {}); if (ev === 'popup') x.close().catch(() => {}); });

const nav = r => page.locator(`.screen.active .nav button[data-route="${r}"]`).click();
const G = '#cardGateLayer ', L = '#cardLoreLayer ';
const openCard = async () => { await nav('cards'); await page.locator(G + '[data-grade="상위신"]').click(); await page.locator(L + '.dz-hero').waitFor(); };
const SCREENS = {
  home: ['.screen.active', async () => {}],
  map: ['.screen.active', async () => { await nav('map'); await page.locator('#mapSceneLayer .mj-detail').click(); }],
  지도장면: ['#mapSceneLayer ', async () => { await nav('map'); await page.locator('#mapSceneLayer.board .mj-place').first().waitFor(); }],
  지도대화: ['#mapSceneLayer ', async () => { await nav('map'); await page.locator('#mapSceneLayer.board .mj-place[data-region="yeojaman"]').click(); await page.locator('#mapSceneLayer .mj-choices button').first().waitFor(); }],
  지도대화잠김: ['#mapSceneLayer ', async () => { await nav('map'); await page.locator('#mapSceneLayer.board .mj-place[data-region="palyoung"]').click(); await page.locator('#mapSceneLayer .mj-choices button').first().waitFor(); }],
  지도대화고흥읍: ['#mapSceneLayer ', async () => { await nav('map'); await page.locator('#mapSceneLayer.board .mj-place[data-region="goheung"]').click(); await page.locator('#mapSceneLayer .mj-choices button').first().waitFor(); }],
  party: ['.screen.active', () => nav('party')],
  codex: ['.screen.active', () => nav('codex')],
  inventory: ['.screen.active', () => page.locator('.screen.active .home-hit[data-screen="inventory"]').click()],
  shop: ['.screen.active', () => page.locator('.screen.active .home-hit[data-screen="shop"]').click()],
  missions: ['.screen.active', () => page.locator('.screen.active .home-hit[data-screen="missions"]').click()],
  격고르기: [G, () => nav('cards')],
  전체도감: ['#cardBookLayer ', async () => { await nav('cards'); await page.locator(G + '.cg-all').click(); }],
  카드목록: ['.screen.active', async () => { await nav('cards'); await page.locator(G + '.cg-all').click(); await page.locator('#cardBookLayer [data-b="craft"]').click(); }],
  도감첫화면: [L + '.dz-hero', openCard],
  도감상세: [L + '.dz-info', async () => { await openCard(); await page.locator(L + '.dz-tools [data-act="detail"]').click(); }],
};
const fresh = async () => {
  await page.goto(URL0); await page.waitForFunction(() => window.hyCards?.length === 125);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('hy-title-passed', '1'); });
  await page.reload(); await page.waitForFunction(() => window.hyCards?.length === 125);
  if (await page.locator('#titleStart').isVisible()) await page.locator('#titleStart').click();
  await page.evaluate(() => { hyState.obtainedCards = hyCards.map(c => c.id); hyState.craftedCards = hyCards.map(c => c.id); hyState.gold = 500000; hySave(); });
};
// 보이는 단추에 번호를 붙인다.
const collect = scope => page.evaluate(scope => {
  const seen = {}, out = [];
  document.querySelectorAll(`${scope.trim()} button, ${scope.trim()} label.u-btn`).forEach((b, i) => {
    if (b.getBoundingClientRect().height) b.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = b.getBoundingClientRect(), s = getComputedStyle(b);
    if (!r.width || !r.height || s.visibility === 'hidden' || s.display === 'none' || b.disabled) return;
    const hit = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, r.top + r.height / 2));
    const inView = r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
    const kind = b.parentElement.className + '|' + b.className.replace(/\b(active|on|selected|locked)\b/g, '') + '|' + Object.keys(b.dataset).join(',');
    seen[kind] = (seen[kind] || 0) + 1;
    // 목록 항목처럼 12개가 넘는 같은 단추는 앞의 둘만, 탭·필터 같은 작은 묶음은 전부 누른다.
    if (seen[kind] > 2 && b.parentElement.querySelectorAll(':scope > button').length > 12) return;
    out.push({ i, label: (b.getAttribute('aria-label') || b.innerText || b.id || b.className).trim().replace(/\s+/g, ' ').slice(0, 24), covered: inView && !!hit && !b.contains(hit) && !hit.contains(b), already: b.classList.contains('active') });
  });
  return out;
}, scope);
const probe = (scope, i) => page.evaluate(async ([scope, i]) => {
  const noisy = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || e.closest('.hy-ripple,.home-live-status,#homeClock,#homeDate,.cg-motes') || e.classList?.contains('hy-ripple'); };
  const baseline = new Set(), key = m => (m.target.id || m.target.className || m.target.nodeName) + ':' + m.type + ':' + (m.attributeName || '');
  const watch = ms => new Promise(res => { const got = []; const o = new MutationObserver(l => got.push(...l)); o.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); setTimeout(() => { o.disconnect(); res(got); }, ms); });
  (await watch(700)).forEach(m => baseline.add(key(m)));
  const el = document.querySelectorAll(`${scope.trim()} button, ${scope.trim()} label.u-btn`)[i];
  const store = JSON.stringify(localStorage), scroll = [...document.querySelectorAll('*')].reduce((a, e) => a + e.scrollTop + e.scrollLeft, 0);
  const p = watch(900); el.scrollIntoView({ block: 'nearest' }); el.click();
  const changed = (await p).filter(m => !noisy(m.target) && !baseline.has(key(m)) && !(m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(n => n.classList?.contains('hy-ripple'))));
  const scroll2 = [...document.querySelectorAll('*')].reduce((a, e) => a + e.scrollTop + e.scrollLeft, 0);
  return changed.length > 0 || store !== JSON.stringify(localStorage) || scroll !== scroll2;
}, [scope, i]);

let total = 0; const dead = [], covered = [];
for (const [name, [scope, go]] of Object.entries(SCREENS)) {
  if (process.argv[2] && !process.argv[2].split(',').includes(name)) continue;
  await fresh(); await go(); await page.waitForTimeout(500);
  const list = await collect(scope);
  console.log(`-- ${name}: ${list.length}개`);
  for (const b of list) {
    await fresh(); await go(); await page.waitForTimeout(400); total++;
    if (b.covered) covered.push(`${name} › ${b.label}`);
    const before = outside;
    let ok = false; try { ok = await probe(scope, b.i); } catch { ok = true; /* 화면이 새로 열렸다 */ }
    if (!ok && outside === before) dead.push(`${name} › ${b.label}${b.already ? ' (이미 선택된 탭)' : ''}`);
  }
}
console.log(`누른 단추 ${total}개`);
console.log('가려진 단추:', covered.length ? '\n  ' + covered.join('\n  ') : '없음');
console.log('반응 없는 단추:', dead.length ? '\n  ' + dead.join('\n  ') : '없음');
console.log('페이지 오류:', errors.length ? [...new Set(errors)].slice(0, 5).join(' | ') : '없음');
if (covered.length || errors.length || dead.some(d => !d.includes('이미 선택된'))) process.exitCode = 1;
await browser.close(); server.close();
