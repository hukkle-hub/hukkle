/* 둘러보기 검사: 지도의 모든 지역에 할 일이 있는지, 고흥읍·소록도를 끝까지 걸을 수 있는지 본다 */
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': mime[extname(p) || '.html'] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, r)); const checks = []; const check = (ok, name) => { checks.push(name); if (!ok) throw new Error(`실패: ${name}`); };
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined }), page = await browser.newPage({ viewport: { width: 412, height: 892 }, hasTouch: true, isMobile: true }), errors = []; page.on('pageerror', e => errors.push(e.message));
const shot = process.env.HY_SHOTS;
try {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.hyCards?.length === 125);
  const L = '#mapSceneLayer ', choices = async () => { await page.waitForSelector(L + '.mj-choices button'); await page.waitForTimeout(60); return page.locator(L + '.mj-choices button').allTextContents(); }, tap = async t => { await page.locator(L + '.mj-choices button', { hasText: t }).first().click(); await page.waitForTimeout(60); };
  for (const done of [false, true]) for (const id of await page.evaluate(() => Object.keys(HY_SCENES.mapScene.places))) {
    await page.evaluate(([id, done]) => { hyState.tutorialComplete = done; hyRoute('map', { direct: true }); hyMapScene.open(id); }, [id, done]); const c = await choices(), locked = !done && !['yeojaman', 'goheung', 'sorok'].includes(id);
    check(c.length >= 2 && (locked ? c[0].includes('여자만부터') : /같이 가자|둘러보자|걷자/.test(c[0])), `${done ? '첫 이야기 뒤' : '새 게임'} ${id}: ${c.join(' / ')}`);
  }
  for (const id of ['goheung', 'sorok']) {
    const before = await page.evaluate(() => ({ ...hyState.itemQty })); await page.evaluate(id => { hyState.walks = {}; hyMapScene.open(id); }, id); await choices(); if (shot) await page.screenshot({ path: `${shot}/w-${id}-0.png` }); await page.locator(L + '.mj-choices button').first().click(); await page.waitForTimeout(80);
    const spots = await page.evaluate(id => HY_SCENES.mapScene.places[id].walk.spots.map(s => [s.name, s.lines.length, s.choices.length]), id); if (shot) { await choices(); await page.screenshot({ path: `${shot}/w-${id}-1.png` }); }
    for (const [n, [name, lines, picks]] of spots.entries()) { await choices(); await tap(name); for (let i = 1; i < lines; i++) await tap('다음 이야기'); const c = await choices(); check(c.length === picks, `${name}: ${c.join(' / ')}`); if (shot && !n) await page.screenshot({ path: `${shot}/w-${id}-2.png` }); await page.locator(L + '.mj-choices button').nth(picks - 1).click(); await page.waitForTimeout(60); if (n < spots.length - 1) { await choices(); await tap('다른 데도'); } }
    await tap('다음 이야기'); if (shot) { await choices(); await page.screenshot({ path: `${shot}/w-${id}-3.png` }); } check((await choices())[0].includes('지도로'), `${id} 마무리`);
    const after = await page.evaluate(id => ({ rate: hyMapApi.record(id), item: { ...hyState.itemQty }, saved: JSON.parse(Object.values(localStorage).find(v => v.includes('"walks"')) || '{}').walks?.[id]?.length }), id); check(after.rate === '100%' && after.saved === spots.length, `${id} 기록 100% 저장`);
    const got = k => Number(after.item[k] || 0) - Number(before[k] || 0); check(id === 'goheung' ? got('paper') === 3 && got('food') === 2 : got('paper') === 0 && got('food') === 0, `${id} 얻은 재료 지전 ${got('paper')} · 주먹밥 ${got('food')}`);
    await page.evaluate(id => hyMapScene.open(id), id); await choices(); await page.locator(L + '.mj-choices button').first().click(); await choices(); await tap(spots[0][0]); await tap('다음 이야기'); await page.locator(L + '.mj-choices button').first().click(); await choices(); check(await page.evaluate(() => Number(hyState.itemQty.paper || 0)) === Number(after.item.paper || 0), `${id} 다시 걸어도 재료는 한 번만`);
    await page.evaluate(id => { hyMapScene.close(); hyRoute('map', { direct: true }); hyMapApi.select(id); }, id); await page.waitForTimeout(60); check(await page.locator('#mapDepart').isEnabled(), `${id} 자세한 지도 단추`); await page.evaluate(() => document.querySelector('#mapDepart').click()); await choices(); check(true, `${id} 자세한 지도에서도 열림`);
  }
  await page.evaluate(() => hyMapScene.open('naro')); await choices(); await tap('동행부터'); check(await page.evaluate(() => document.querySelector('.screen.active').dataset.screen) === 'party' && (await page.textContent('#partyRouteName')).includes('나로도'), '동행부터 고르자 → 그 지역에 맞춘 파티 화면');
  check(!errors.length, `오류 없음 ${errors.join()}`); console.log(JSON.stringify({ passed: true, checks }, null, 1));
} finally { await browser.close(); server.close(); }
