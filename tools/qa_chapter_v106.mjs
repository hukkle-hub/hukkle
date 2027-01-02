/* 이야기 1장 검사: 처음 하는 사람이 메인의 퀘스트 칸에서 들어가 여덟 마당을 끝까지 하고, 보상이 한 번만 저장되는지 본다 */
import { chromium } from 'playwright'; import { playEncounter } from './encounter_driver.mjs'; import { createServer } from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import { extname, join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': mime[extname(p) || '.html'] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, r)); const checks = []; const check = (ok, name) => { checks.push(name); if (!ok) throw new Error(`실패: ${name}`); };
const shots = process.env.HY_SHOTS; if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined }), errors = [], miss = [];
const [W, H] = [Number(process.env.HY_W || 412), Number(process.env.HY_H || 892)];
const c = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage();
await c.addInitScript(() => { window.HY_ROAD_RATE = 1; });
p.on('pageerror', e => errors.push(e.message)); p.on('response', r => { if (r.status() >= 400) miss.push(r.url()); });
const seen = new Set(), snap = async n => { if (shots && !seen.has(n)) { seen.add(n); await p.waitForTimeout(700); await p.screenshot({ path: `${shots}/${n}.png` }); } };
const st = () => p.evaluate(() => ({ gold: hyState.gold, gem: hyState.gem, cards: [...hyState.obtainedCards], frag: { ...hyState.cardFragments }, claimed: [...(hyState.chapter?.claimed || [])] }));
try {
  await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction('window.hyStartChapter&&window.hyCards', null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => hyRoute('home', { direct: true })); await p.waitForTimeout(600); await snap('00-home'); const first = await st();
  await p.locator('#homeQuest').click();
  let f; for (let i = 0; i < 150 && !f; i++) { const x = p.frames().find(x => x.url().includes('chapter=1')); if (x && await x.evaluate(() => !!document.querySelector('#chap .row')).catch(() => false)) f = x; else await p.waitForTimeout(100); }
  check(!!f, '이야기 목록이 열림'); await snap('01-list'); await f.locator('#chap .facts summary').first().click(); await snap('01b-facts'); await f.locator('#chap .facts summary').first().click();
  const has = s => f.locator(s).count();
  for (let n = 1; n <= 8; n++) {
    await f.locator(`#chap [data-stage="s${n}"]`).click(); let done = false;
    for (let i = 0; i < 200 && !done; i++) {
      await p.waitForTimeout(60); const v = await f.evaluate(() => HYChapter.view());
      if (await has('#enc.open')) { await snap((await f.locator('#enc').textContent()).includes('불쑥') || n === 2 ? `s${n}-road` : `s${n}-fight`); await playEncounter(f, p, {}); continue; }
      if (await has('#chap .get')) { await snap(`s${n}-reward`); await f.locator('#chap [data-ok]').click(); continue; }
      if (v === 'list') { done = true; break; }
      if (v === 'talk') { await snap(`s${n}-talk`); if (n === 8 && (await f.locator('#chap .bg').getAttribute('style')).includes('farewell')) await snap('s8-farewell'); await f.locator('#chap [data-next]').click({ timeout: 2000 }).catch(() => {}); continue; }
      if (v === 'choice') { await f.locator('#chap [data-opt="0"]').click({ timeout: 2000 }).catch(() => {}); continue; }
      if (v === 'search') { await snap(`s${n}-search`); const id = await f.evaluate(() => document.querySelector('#chap .spot:not(.done)')?.dataset.spot); if (id) await f.locator(`#chap [data-spot="${id}"]`).click({ timeout: 2000, force: true }).catch(() => {}); continue; }
      if (v === 'rite') { await snap(`s${n}-rite`); if (!seen.has('miss')) { seen.add('miss'); await f.locator('#chap [data-step="3"]').click(); check((await f.locator('#chap [data-hint]').textContent()).includes('점순'), '차례가 틀리면 알려 줌'); } for (let k = 0; k < 4; k++) await f.locator(`#chap [data-step="${k}"]`).click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(1200); continue; }
      if (v === 'name') { await snap(`s${n}-name`); await f.locator('#chap [data-name="0"]').click(); await f.locator('#chap [data-name="1"]').click(); await p.waitForTimeout(1200); continue; }
      if (v === 'lost') { await f.locator('#chap [data-again]').click(); continue; }
    }
    check(done, `${n}마당 완료`);
  }
  await snap('09-end'); const end = await st();
  check(['c086', 'c052', 'c053', 'c025', 'c064', 'c060'].every(id => end.cards.includes(id)), '새 그림 여섯 장을 받음');
  check(end.claimed.filter(k => /^ch1\.s\d$/.test(k)).length === 8 && end.claimed.includes('ch1.chest'), '여덟 마당과 보따리 보상이 저장됨');
  check(end.gold - first.gold >= 20000 && end.gem - first.gem >= 180, `보상 합계 돈 ${end.gold - first.gold} 옥 ${end.gem - first.gem}`);
  check(end.claimed.filter(k => k.startsWith('ch1.road.')).length === 5, '길 위의 잡귀 다섯 번');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('hy-ui-state')).chapter?.claimed?.length === 17), '보상이 기기에 저장됨');
  await f.locator('#chap [data-stage="s1"]').click(); for (let i = 0; i < 20 && await f.evaluate(() => HYChapter.view()) === 'talk'; i++) { await f.locator('#chap [data-next]').click(); await p.waitForTimeout(80); }
  check((await st()).gold === end.gold, '다시 보면 보상을 또 주지 않음');
  await f.locator('#chap [data-back]').click(); await p.waitForTimeout(800); check(await p.evaluate(() => hyState.screen === 'home'), '메인으로 돌아옴'); check((await p.locator('#homeQuest').textContent()).includes('완료'), '퀘스트 칸에 완료 표시'); await snap('10-home-done');
  check(!errors.length, `오류 없음 ${errors.join()}`); check(!miss.length, `빠진 파일 없음 ${miss.slice(0, 3).join()}`); console.log(JSON.stringify({ passed: true, size: `${W}x${H}`, checks, gain: { gold: end.gold - first.gold, gem: end.gem - first.gem } }));
} catch (e) { console.log(checks.slice(-6), errors.slice(0, 3), miss.slice(0, 3)); if (shots) await p.screenshot({ path: `${shots}/fail.png` }); throw e; } finally { await browser.close(); server.close(); }
