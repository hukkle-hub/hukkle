/* v90.3 카드 도감 검수 — 보유 카드 전부를 열어 넘침·깨진 그림·버튼 동작을 확인한다. */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), out = join(root, 'qa-dossier');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/favicon.ico') { r.writeHead(204); return r.end(); } const f = join(root, p === '/' ? 'index.html' : p), b = await readFile(f); r.writeHead(200, { 'content-type': mime[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(4192, '127.0.0.1', r)); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
const page = await browser.newPage({ viewport: { width: 800, height: 1280 } }); page.setDefaultTimeout(8000);
const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) errors.push(r.status() + ' ' + r.url()); });
const check = (ok, m) => { if (!ok) throw Error(m); console.log('ok  ' + m); };
const shot = async n => { await page.waitForTimeout(350); await page.screenshot({ path: join(out, n + '.png') }); };
const L = '#cardLoreLayer ';
try {
  await page.goto('http://127.0.0.1:4192/'); await page.waitForFunction(() => window.hyCards?.length === 125);
  await page.evaluate(() => { hyRoute('codex', { direct: true }); }); await page.waitForTimeout(400);
  const grade = await page.evaluate(() => hyCards.find(c => c.id === 'c075').grade);
  await page.locator(`#codexCats [data-cat="${grade}"]`).click(); await page.waitForTimeout(500);
  await page.locator('#entryList .entry', { hasText: '해신 당골' }).click(); await page.waitForSelector(L + '.dz-hero'); check(await page.locator(L + '.dz-hero').isVisible() && !await page.locator(L + '.dz-info').isVisible(), '기본은 일러스트 메인 화면'); await shot('c075-main'); await page.locator(L + '[data-act="detail"]').click(); check(await page.locator(L + '.dz-info').isVisible() && !await page.locator(L + '.dz-hero').isVisible(), '상세보기를 누르면 정보 화면으로 바뀐다');
  check(await page.locator(L + 'h2').textContent() === '해신 당골', '기록에서 카드를 누르면 상세가 열린다'); await shot('c075-skill');
  for (const t of ['info', 'story', 'art']) { await page.locator(L + `[data-tab="${t}"]`).click(); await shot('c075-' + t); }
  await page.locator(L + '[data-tab="skill"]').click(); await page.locator(L + '[data-v="7"]').click(); await shot('c075-seven'); check([8, 9].includes(await page.locator(L + '.dz-skill').count()), '7성 카드는 고정된 전용 스킬을 보여 준다');
  await page.locator(L + '[data-act="main"]').click(); await page.locator(L + '.dz-tools [data-act="full"]').click(); await shot('c075-full'); await page.locator(L + '.dz-exit').click();
  await page.locator(L + '[data-act="fav"]').click(); check(await page.evaluate(() => hyState.favCards.includes('c075')), '즐겨찾기 저장');
  await page.locator(L + '[data-act="detail"]').click(); const p0 = await page.evaluate(() => hyState.party.includes('c075')); await page.locator(L + '[data-act="party"]').click(); const p1 = await page.evaluate(() => [hyState.party.includes('c075'), hyState.party.length, new Set(hyState.party).size]); check(p0 && !p1[0] && p1[1] === 5 && p1[2] === 5, '파티에서 빼면 다른 카드가 채워 다섯 장 유지'); await page.locator(L + '[data-act="party"]').click(); check(await page.evaluate(() => hyState.party.includes('c075') && new Set(hyState.party).size === 5), '다시 켜면 파티에 들어간다');
  await page.locator(L + '[data-act="main"]').click(); await page.locator(L + '[data-act="next"]').click(); check(await page.locator(L + 'h2').textContent() !== '해신 당골', '다음 카드로 넘어간다'); await page.locator(L + '[data-act="detail"]').click(); await page.locator(L + '[data-v="7"]').click(); check(await page.locator(L + '.dz-skill.locked').count() === 5, '7성 전 카드는 후보 다섯 가지를 보여 준다'); await page.locator(L + '[data-act="companion"]').click(); check(await page.evaluate(() => hyCards.find(c => c.id === hyState.companionCard).name) === await page.locator(L + 'h2').textContent(), '동행하기 저장');
  await page.evaluate(() => { hyState.obtainedCards = hyCards.map(c => c.id); hyState.craftedCards = hyCards.map(c => c.id); });
  await page.locator(L + '[data-act="main"]').click(); await page.locator(L + '[data-act="next"]').click(); const bad = [];
  for (let i = 0; i < 125; i++) {
    const look = () => page.evaluate(async () => { const L = document.querySelector('#cardLoreLayer'), g = document.querySelector('#game').getBoundingClientRect(), vis = e => e.getClientRects().length; await Promise.all([...L.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); const over = [...L.querySelectorAll('h2,.dz-name,.dz-strip,.dz-tabs,footer,footer button,.dz-id,.dz-src,.dz-stage,.dz-tools button')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.right > g.right + 1 || r.bottom > g.bottom + 1 || r.left < g.left - 1; }).map(e => e.className || e.tagName); const clip = [...L.querySelectorAll('footer button,h2,.dz-tabs button')].filter(vis).some(e => e.scrollWidth > e.clientWidth + 1); const box = s => { const e = L.querySelector(s); return e && vis(e) ? e.getBoundingClientRect() : null; }, nm = box('.dz-name'), tl = box('.dz-tools'), m = box('.dz-main'), h = box('.dz-frame') || box('.dz-hero'), id = box('.dz-src'), ft = box('footer'); return { name: L.querySelector('h2').textContent, broken: [...L.querySelectorAll('img')].some(i => !i.naturalWidth), over, clip, hit: !!(nm && nm.bottom > tl.top) || !!(id && id.bottom > ft.top + 1), gap: !!(m && (m.left > h.left + 1 || m.right < h.right - 1 || m.bottom < h.bottom - 1 || m.top > h.top + 1)) }; });
    const wrong = r => r.broken || r.over.length || r.clip || r.hit || r.gap;
    const a = await look(); if (wrong(a)) bad.push({ main: a }); if ([3, 40, 90].includes(i)) await shot('card-' + i);
    await page.locator(L + '[data-act="detail"]').click(); const d = await look(); if (wrong(d)) bad.push({ detail: d }); if (i === 90) await shot('card-90-detail');
    await page.locator(L + '[data-act="main"]').click(); await page.locator(L + '[data-act="next"]').click();
  }
  check(!bad.length, '125장 모두 두 화면에서 넘침·깨짐·빈틈 없음 ' + JSON.stringify(bad.slice(0, 5)) + bad.length);
  await page.locator(L + '[data-act="detail"]').click(); await page.locator(L + '[data-act="evolve"]').click(); check(await page.evaluate(() => document.querySelector('.screen.active').dataset.screen === 'cards' && !document.querySelector('#cardLoreLayer').classList.contains('open')), '진화 버튼은 진화 화면으로 간다');
  check(!errors.length, '페이지 오류 0 ' + errors.slice(0, 3).join('|'));
} catch (e) { console.error('FAIL ' + e.message, errors.slice(0, 3)); await shot('failure'); process.exitCode = 1; } finally { await browser.close(); server.close(); }
