/* v90.2 상태 검수 — 메인 화면이 실제 진행을 따라가는지 본다.
 * (1) 새 게임: 홈=첫 이야기, 오늘의 기록 0%
 * (2) 여자만을 깨면: 홈=녹동항 안내, 기록률·도감 상승, 도감 여자만 갱신, 얻은 카드 반영
 * (3) 홈 카드를 누르면 녹동항 여정이 열린다 / 중간에 나오면 '이어가기'
 * (4) 날짜가 바뀌면 일일 임무가, 주가 바뀌면 주간 임무가 초기화된다. 이야기 임무는 그대로다
 * (5) 다섯 지역을 다 깨면 지도로 보낸다 */
import { autoSkipRite, playEncounter } from './encounter_driver.mjs';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), out = join(root, 'qa-state');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p === '/favicon.ico') { r.writeHead(204); return r.end(); } const f = join(root, p === '/' ? 'index.html' : p), b = await readFile(f); r.writeHead(200, { 'content-type': mime[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(4191, '127.0.0.1', r)); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
const page = await browser.newPage({ viewport: { width: 800, height: 1280 } }); await autoSkipRite(page); page.setDefaultTimeout(15000);
const errors = []; page.on('pageerror', e => errors.push(String(e)));
const check = (ok, m) => { if (!ok) throw Error(m); console.log('ok  ' + m); };
const open = async () => { await page.goto('http://127.0.0.1:4191/'); await page.waitForFunction(() => window.hyCards?.length === 125); await page.waitForTimeout(500); };
const go = async n => { await page.evaluate(n => hyRoute(n, { direct: true }), n); await page.waitForTimeout(350); };
const home = async () => { await go('home'); return page.evaluate(() => ({ t: document.querySelector('.home-action').innerText.replace(/\s+/g, ' '), rate: parseInt(document.getElementById('homeRecordRate').textContent.replace(/\D/g, '')) })); };
const shot = n => page.screenshot({ path: join(out, n + '.png') });
try {
  await open(); const h0 = await home(); check(/첫 이야기/.test(h0.t), '새 게임 홈: ' + h0.t);
  await go('missions'); check(await page.locator('#dailyPercent').textContent() === '0%', '오늘의 기록이 0%에서 시작');
  await go('codex'); const c0 = parseInt(await page.locator('#codexTotalProgress').textContent()); check(c0 === h0.rate, `홈=기록 화면 (${c0}%)`);
  await go('map'); await page.locator('#mapDepart').click();
  let f; for (let i = 0; i < 60 && !f; i++) { await page.waitForTimeout(500); f = page.frames().find(x => /dungeon-flow/.test(x.url())); }
  await f.waitForSelector('#nextTravel'); await page.waitForTimeout(800);
  for (let i = 0; i < 4; i++) { await f.locator('#nextTravel').click(); if (i === 1) await playEncounter(f, page); }
  for (let c = 0; c < 3; c++) { if (!await f.locator('#investSheet').evaluate(e => e.classList.contains('open'))) await f.locator('#nextClue').click(); for (let k = 0; k < 4; k++) { await f.locator('#advanceInvest').click(); await page.waitForTimeout(150); } }
  const mid = await home(); check(/진행 중인 이야기 여자만/.test(mid.t), '중간에 나온 홈: ' + mid.t);
  await page.locator('.home-action').click(); await page.waitForTimeout(1500); f = page.frames().find(x => /region=yeoja/.test(x.url()));
  await f.locator('#enterDungeon').click().catch(() => {});
  for (const z of [0, 1, 3, 5, 6]) { await f.locator(`.zone[data-i="${z}"]`).click(); await f.locator('#stageChoices [data-choice="safe"]').click(); await playEncounter(f, page); await page.waitForTimeout(200); }
  await f.locator('#completeRegion').click(); await f.locator('#confirmBoss').click();
  await f.waitForFunction(() => window.hyPan?.state() && !hyPan.state().busy);
  for (let i = 0; i < 20; i++) { const x = await f.evaluate(() => hyPan.state()); if (x.won) break; await f.locator(`[data-skill="${x.response}"]:visible`).first().click(); await page.waitForTimeout(300); await f.waitForFunction(() => !hyPan.state().busy, null, { timeout: 20000 }); }
  await page.waitForTimeout(800);
  const h1 = await home(); await shot('home-after'); check(/다음 이야기 녹동항/.test(h1.t), '깬 뒤 홈: ' + h1.t); check(h1.rate > h0.rate, `기록률 상승 ${h0.rate}% → ${h1.rate}%`);
  await go('codex'); const y = await page.evaluate(() => { return document.getElementById('codexMeta').innerText.replace(/\s+/g, ' '); }); await shot('codex-after'); check(parseInt(y.match(/(\d+)%/)[1]) >= 80, '도감 여자만: ' + y.slice(0, 20)); check(parseInt(await page.locator('#codexTotalProgress').textContent()) === h1.rate, '깬 뒤에도 홈=기록 화면');
  const cardsOk = await page.evaluate(() => { const own = hyState.obtainedCards.length; let n = 0; document.querySelectorAll('#codexCats button').forEach(b => { if (/잡귀|신령$|하위신|상위신|대신/.test(b.dataset.cat) && b.dataset.cat !== '귀신·신령') n += parseInt(b.querySelector('small').textContent); }); return [own, n]; }); check(cardsOk[0] === cardsOk[1], `도감 카드 수 = 보유 카드 수 (${cardsOk})`);
  await go('missions'); await page.evaluate(() => document.querySelector('[data-cat="일일"]').click()); await shot('missions-after'); check(parseInt(await page.locator('#dailyPercent').textContent()) > 0, '오늘의 기록이 실제 진행을 따른다 ' + await page.locator('#dailyPercent').textContent());
  await home(); await page.locator('.home-action').click(); await page.waitForTimeout(1200); check(/region=nokdong/.test(await page.evaluate(() => document.getElementById('journeyFrame').src)), '홈에서 녹동항 여정이 바로 열린다');
  await page.evaluate(() => { hyState.firstDestination = 'naro'; const s = JSON.parse(localStorage.getItem('hy-dungeon-flow-v660')); s.naro = { ...(s.naro || {}), routeDone: true }; localStorage.setItem('hy-dungeon-flow-v660', JSON.stringify(s)); });
  const hn = await home(); check(/진행 중인 이야기 나로도/.test(hn.t), '마지막에 고른 지역을 이어간다: ' + hn.t);
  await page.evaluate(() => { hyState.claimed = ['m1', 'm5', 'm6', 'm7']; hyState.dailyBundleClaimed = true; hyState.missionProgress.m1 = 1; hyState.missionProgress.m6 = 1; hyState.weekRegions = ['yeoja', 'nokdong', 'naro']; hyState.missionDay = '2000-01-01'; hyState.missionWeek = '2000-01-01'; hyRenderMissions(); });
  const r = await page.evaluate(() => ({ c: hyState.claimed, d: hyState.dailyBundleClaimed, p: hyState.missionProgress, w: hyState.weekRegions })); check(JSON.stringify(r.c) === '["m1"]' && !r.d && r.p.m1 === 1 && !r.p.m6 && !r.w.length, '날짜·주가 바뀌면 일일·주간만 초기화');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('hy-dungeon-flow-v660')); for (const k of ['yeoja', 'nokdong', 'palyoung', 'geogeum', 'naro']) s[k] = { ...(s[k] || {}), battle: { completed: true } }; localStorage.setItem('hy-dungeon-flow-v660', JSON.stringify(s)); });
  const h2 = await home(); check(/다섯 지역 기록 완료/.test(h2.t), '모두 깬 홈: ' + h2.t); await page.locator('.home-action').click(); await page.waitForTimeout(600); check(await page.evaluate(() => document.querySelector('.screen.active').dataset.screen) === 'map', '모두 깬 뒤에는 지도로 이동');
  check(!errors.length, '페이지 오류 0 ' + errors.join('|'));
} catch (e) { console.error('FAIL ' + e.message, errors); await shot('failure'); process.exitCode = 1; } finally { await browser.close(); server.close(); }
