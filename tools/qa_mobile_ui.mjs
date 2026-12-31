import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../', import.meta.url).pathname.replace(/^\/(.:)/, '$1');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.json':'application/json', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4' };
// 설치한 앱(홈 화면·APK)도 세로로 열려야 한다.
if (JSON.parse(await readFile(join(root, 'manifest.webmanifest'), 'utf8')).orientation !== 'portrait') throw new Error('manifest.webmanifest orientation must be portrait');
if (!(await readFile(join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8')).includes('android:screenOrientation="sensorPortrait"')) throw new Error('AndroidManifest screenOrientation must be sensorPortrait');
const server = createServer(async (req, res) => {
  try {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = normalize(join(root, clean === '/' ? 'index.html' : clean));
    if (!(await stat(file)).isFile()) throw new Error('not file');
    res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
// Matches a portrait phone (v91 세로 화면).
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(5000);
await page.route('https://ybflkszmymalhafzzdbs.supabase.co/functions/v1/hy/system/status**', route =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, maintenance: false, force_update: false }),
  })
);
const errors = [];
page.on('pageerror', error => errors.push(error.stack || String(error)));
page.on('console', message => {
  if (message.type() === 'error') {
    const location = message.location();
    errors.push(location.url ? `${message.text()} @ ${location.url}` : message.text());
  }
});
page.on('response', response => {
  if (response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
});
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
await mkdir(join(root, 'qa-screenshots'), { recursive: true });
await page.screenshot({ path: join(root, 'qa-screenshots', '01-title.png') });

const layoutChecks = await page.evaluate(() => {
  const game = document.querySelector('#game').getBoundingClientRect();
  const inside = el => {
    const r = el.getBoundingClientRect();
    return r.left >= game.left - 1 && r.top >= game.top - 1 &&
      r.right <= game.right + 1 && r.bottom <= game.bottom + 1;
  };
  const lowerTitleControls = ['titlePrologue', 'titleStart', 'titleNotice']
    .map(id => document.getElementById(id));
  return {
    portraitStage: game.height / game.width > 1.3,
    centered: Math.abs((game.left + game.right) / 2 - innerWidth / 2) < 1,
    gameInsideViewport: game.left >= -1 && game.top >= -1 &&
      game.right <= innerWidth + 1 && game.bottom <= innerHeight + 1,
    titleControlsInside: lowerTitleControls.every(inside),
    titleControlsOnArtwork: lowerTitleControls.every(el => {
      const r = el.getBoundingClientRect();
      return r.top >= game.top + game.height * .6 && r.bottom <= game.bottom;
    }),
  };
});

const titleStabilityChecks = await page.evaluate(() => {
  const game = document.querySelector('#game').getBoundingClientRect();
  const loader = document.querySelector('#titleLoad');
  const targets = {};
  const rects = [];
  let aligned = true;
  let centerHit = true;
  for (const id of ['titlePrologue', 'titleStart', 'titleNotice']) {
    const el = document.getElementById(id), r = el.getBoundingClientRect();
    targets[id] = [(r.left-game.left)/game.width,(r.top-game.top)/game.height,r.width/game.width,r.height/game.height].map(x => Number(x.toFixed(4)));
    aligned &&= r.width >= 44 && r.height >= 40 && rects.every(o => r.right <= o.left || r.left >= o.right || r.bottom <= o.top || r.top >= o.bottom);
    rects.push(r);
    centerHit &&= el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  }
  return {
    artwork: document.querySelector('.title-art')?.getAttribute('src') === 'assets/portrait/title.webp',
    loaderReady: loader.classList.contains('ready'),
    loaderHidden: getComputedStyle(loader).visibility === 'hidden' && Number(getComputedStyle(loader).opacity) === 0,
    loaderAriaHidden: loader.getAttribute('aria-hidden') === 'true',
    aligned,
    centerHit,
    targets,
  };
});

const utilityChecks = [];
const utilityFontChecks = [];
await page.locator('#titlePrologue').click();
utilityChecks.push(await page.evaluate(() => {
  const layer = document.querySelector('#utilityLayer');
  const card = document.querySelector('.prologue-card')?.getBoundingClientRect();
  const actions = document.querySelector('.prologue-actions')?.getBoundingClientRect();
  const game = document.querySelector('#game').getBoundingClientRect();
  return !layer.classList.contains('hidden') && card && actions &&
    card.bottom <= actions.top && actions.bottom <= game.bottom + 1;
}));
utilityFontChecks.push(await page.evaluate(() => [...document.querySelectorAll('#utilityWindow button,#utilityWindow p,#utilityWindow small,#utilityWindow span,#utilityWindow b')].filter(el => el.textContent.trim() && el.getClientRects().length).every(el => parseFloat(getComputedStyle(el).fontSize) >= 12)));
await page.screenshot({ path: join(root, 'qa-screenshots', '01b-prologue.png') });
await page.locator('#utilityClose').click();
for (const id of ['titleNotice', 'titleSettings', 'titleAccount', 'titleSupport']) {
  console.log(`QA utility: ${id}`);
  await page.locator(`#${id}`).click();
  utilityChecks.push(await page.locator('#utilityLayer').evaluate(el => !el.classList.contains('hidden')));
  utilityFontChecks.push(await page.evaluate(() => [...document.querySelectorAll('#utilityWindow button,#utilityWindow p,#utilityWindow small,#utilityWindow span,#utilityWindow b')].filter(el => el.textContent.trim() && el.getClientRects().length).every(el => parseFloat(getComputedStyle(el).fontSize) >= 12)));
  if (id === 'titleNotice') await page.screenshot({ path: join(root, 'qa-screenshots', '01c-notice.png') });
  await page.locator('#utilityClose').click();
}
await page.locator('#titleStart').click();
await page.waitForSelector('.screen[data-screen="home"].active');
await page.evaluate(() => { window.hyState.motion = false; window.hySave(); });

const homeHitGeometry = await page.evaluate(() => {
  const game = document.querySelector('#game').getBoundingClientRect();
  /* v91 세로 홈: 가방·상점·임무는 타일, 나머지는 아래 메뉴 */
  const targets = [
    ...['inventory','shop','missions'].map(name => [name, `.screen.active .home-hit[data-screen="${name}"]`]),
    ...['home','map','cards','party','codex'].map(name => [name, `.screen.active .nav button[data-route="${name}"]`]),
  ];
  const actual = {};
  const rects = [];
  let aligned = true;
  let separated = true;
  for (const [name, selector] of targets) {
    const el = document.querySelector(selector), r = el.getBoundingClientRect();
    actual[name] = [(r.left-game.left)/game.width,(r.top-game.top)/game.height].map(value => Number(value.toFixed(4)));
    aligned &&= r.width >= 44 && r.height >= 44 && r.left >= game.left - 1 && r.right <= game.right + 1 && r.bottom <= game.bottom + 1 && el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    separated &&= rects.every(o => r.right <= o.left + 1 || r.left >= o.right - 1 || r.bottom <= o.top + 1 || r.top >= o.bottom - 1);
    rects.push(r);
  }
  return { aligned, separated, actual };
});

const manifest = JSON.parse(await readFile(join(root, 'card_manifest_v47.json'), 'utf8'));
const cards = Array.isArray(manifest) ? manifest : (manifest.cards || []);
const ids = cards.map(card => card.id);
const skillRule = cards.every(card =>
  Array.isArray(card.skills) &&
  card.skills.length === 6 &&
  card.skills.every((skill, index) => skill.star === index + 1)
);
const result = { cards: cards.length, duplicateIds: ids.length - new Set(ids).size, skillRule };
const screens = ['home','map','inventory','cards','codex','party','shop','missions'];
let cinematicCount = 0;
const routeFailures = [];
const internalHeaderChecks = [];
const minimumFontChecks = [];
// 카드 탭은 격 고르기, 지도 탭은 지도 장면으로 열린다. 덮은 화면을 닫고 원래 검사를 이어 간다.
const closeSkin = async () => { if (await page.locator('#cardLoreLayer.open').count()) await page.locator('#cardLoreLayer .dz-prev').click(); await page.waitForFunction(() => !document.querySelector('#cardLoreLayer.open')); if (await page.locator('#cardGateLayer.open').count()) await page.locator('#cardGateLayer .cg-all').click(); if (await page.locator('#cardBookLayer.open').count()) await page.evaluate(() => { document.querySelector('#cardBookLayer').className = ''; }); if (await page.locator('#mapSceneLayer.open').count()) await page.locator('#mapSceneLayer .mj-detail').click(); };
/* ‹ 는 바로 앞 화면으로 간다. 거듭 누르면 반드시 메인에 닿아야 한다 */
const goHome = async () => { for (let n = 0; n < 12; n++) { if (await page.locator('.screen.active').getAttribute('data-screen') === 'home') return; await page.evaluate(() => window.hyBackTrail.go()); await page.waitForTimeout(160); } throw new Error('뒤로가기로 메인에 닿지 못함'); };
const goTo = async screen => {
  await closeSkin();
  let current = await page.locator('.screen.active').getAttribute('data-screen');
  if (['inventory','shop','missions'].includes(screen)) {
    if (current !== 'home') await goHome();
    await page.locator(`.screen.active .home-hit[data-screen="${screen}"]`).click();
  } else await page.locator(`.screen.active .nav button[data-route="${screen}"]`).click();
};
for (let i = 0; i < 50; i++) {
  const screen = screens[i % screens.length];
  console.log(`QA route ${i + 1}/50: ${screen}`);
  if (screen === 'home') {
    const current = await page.locator('.screen.active').getAttribute('data-screen');
    if (current !== 'home') await goHome();
  } else {
    await goTo(screen);
  }
  await page.waitForTimeout(40);
  const active = await page.locator('.screen.active').getAttribute('data-screen');
  if (active !== screen) routeFailures.push({ expected: screen, active });
  if (!['home','title','journey'].includes(screen)) minimumFontChecks.push(await page.evaluate(screenName => ({ screen:screenName, offenders:[...document.querySelectorAll('.screen.active button,.screen.active p,.screen.active small,.screen.active b,.screen.active span:not(.ico):not(.fit-dot)')].filter(el => el.textContent.trim() && el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 12).slice(0,8).map(el => ({ tag:el.tagName, cls:el.className, text:el.textContent.trim().slice(0,28), px:getComputedStyle(el).fontSize })) }), screen));
  cinematicCount += await page.locator('.cinematic.active,.inventory-cinematic.active,.card-cinematic.active,.codex-cinematic.active').count();
}
for (let i = 0; i < screens.length; i++) {
  await page.evaluate(name => window.hyRoute(name, { direct: true }), screens[i]);
  await page.waitForTimeout(120);
  if (!['home'].includes(screens[i])) internalHeaderChecks.push(await page.evaluate(() => {
    const game = document.querySelector('#game').getBoundingClientRect();
    const title = document.querySelector('.screen.active .screen-title').getBoundingClientRect();
    const currency = document.querySelector('.screen.active .currency').getBoundingClientRect();
    return currency.left >= game.left + game.width * .5 && currency.right <= game.right + 1 && title.right + 8 <= currency.left;
  }));
  await page.screenshot({ path: join(root, 'qa-screenshots', `${String(i + 2).padStart(2, '0')}-${screens[i]}.png`) });
}
await page.evaluate(() => window.hyRoute('cards', { direct: true }));
await page.waitForTimeout(700); // 화면 전환이 끝난 뒤에 잰다
const cardPresentationChecks = await page.evaluate(() => {
  const hero = document.querySelector('.screen.active .card-world').getBoundingClientRect();
  const nameplate = document.querySelector('.screen.active .card-nameplate').getBoundingClientRect();
  const evolution = document.querySelector('.screen.active .evolution-strip-v4').getBoundingClientRect();
  const units = [...document.querySelectorAll('.screen.active .card-unit-v4')].slice(0, 2).map(el => el.getBoundingClientRect());
  const filterSheet = document.querySelector('.screen.active #cardFilters');
  const filterToggle = document.querySelector('.screen.active #cardFilterToggle');
  return {
    heroWidth: Math.round(hero.width),
    heroHeight: Math.round(hero.height),
    galleryScale: hero.width >= 220 && hero.height >= 280,
    twoColumnCatalog: units.length < 2 || (Math.abs(units[0].top - units[1].top) < 2 && units[1].left > units[0].left),
    filterCollapsed: !filterSheet.classList.contains('open') && filterToggle.getAttribute('aria-expanded') === 'false',
    controlsClear: nameplate.bottom + 4 <= evolution.top,
  };
});
const catalogTopBeforeFilter = await page.locator('#cardGrid').evaluate(el => Math.round(el.getBoundingClientRect().top));
await page.locator('#cardFilterToggle').click();
const cardFilterOpenChecks = await page.evaluate((topBefore) => ({
  opened: document.querySelector('#cardFilters')?.classList.contains('open') === true,
  expanded: document.querySelector('#cardFilterToggle')?.getAttribute('aria-expanded') === 'true',
  catalogTopBefore: topBefore,
  catalogTopAfter: Math.round(document.querySelector('#cardGrid').getBoundingClientRect().top),
  catalogDidNotMove: Math.abs(document.querySelector('#cardGrid').getBoundingClientRect().top - topBefore) < 6,
}), catalogTopBeforeFilter);
await page.locator('#cardFilters [data-grade="잡귀"]').click();
const gradeFilterApplied = await page.evaluate(() => window.hyState.cardGradeFilter === '잡귀' && document.querySelector('#cardFilterSummary')?.textContent.includes('잡귀'));
await page.locator('#cardFilters [data-grade="전체"]').click();
await page.locator('#cardFilters [data-trait="물"]').click();
const traitFilterApplied = await page.evaluate(() => window.hyState.cardTraitFilter === '물' && document.querySelector('#cardFilterSummary')?.textContent.includes('물'));
await page.locator('#cardFilters [data-trait="전체"]').click();
await page.locator('#cardFilterClose').click();
const cardFilterChecks = {...cardFilterOpenChecks, gradeFilterApplied, traitFilterApplied, closed:await page.locator('#cardFilters').evaluate(el => !el.classList.contains('open'))};
await page.evaluate(() => window.hyRoute('codex', { direct: true }));
const recordTaxonomyChecks = await page.evaluate(() => ({
  screenTitle: document.querySelector('.screen.active .screen-title h1')?.textContent.trim() === '기록',
  navLabel: document.querySelector('.screen.active .nav button[data-route="codex"]')?.textContent.trim() === '기록',
  homeLabel: document.querySelector('.screen[data-screen="home"] .nav button[data-route="codex"]')?.textContent.trim() === '기록',
}));
const gradeCodexChecks = await page.evaluate(() => {
  const expected = { 잡귀:32, 하위신:26, 신령:24, 상위신:23, 대신:20 };
  const counts = Object.fromEntries(Object.keys(expected).map(grade => [grade, window.hyCards.filter(card => card.grade === grade).length]));
  const scheduleIds = Object.values(window.hyDaesinRaidSchedule).flatMap(slot => slot.ids);
  const craftIds = ['c088','c077','c066','c011','c098'];
  const timeSamples = {
    yeoja: window.hyDaesinRaidStatus('yeoja', new Date('2030-01-02T22:15:00Z')).open,
    nokdong: window.hyDaesinRaidStatus('nokdong', new Date('2030-01-03T03:15:00Z')).open,
    palyoung: window.hyDaesinRaidStatus('palyoung', new Date('2030-01-03T09:15:00Z')).open,
    geogeum: window.hyDaesinRaidStatus('geogeum', new Date('2030-01-03T12:15:00Z')).open,
    naro: window.hyDaesinRaidStatus('naro', new Date('2030-01-03T14:15:00Z')).open,
  };
  document.querySelector('#codexCats [data-cat="잡귀"]')?.click();
  return {
    counts,
    exactDistribution: Object.keys(expected).every(grade => counts[grade] === expected[grade]),
    allNamed: window.hyCards.length === 125 && window.hyCards.every(card => typeof card.name === 'string' && card.name.trim()),
    uniqueNames: new Set(window.hyCards.map(card => card.name)).size === 125,
    gradeTabs: Object.keys(expected).every(grade => !!document.querySelector(`#codexCats [data-cat="${grade}"]`)),
    scheduledDaesin: scheduleIds.length === 15 && new Set(scheduleIds).size === 15 && scheduleIds.every(id => window.hyCards.find(card => card.id === id)?.grade === '대신'),
    craftDaesin: craftIds.every(id => window.hyCards.find(card => card.id === id)?.grade === '대신') && craftIds.every(id => !scheduleIds.includes(id)),
    normalPoolsExcludeDaesin: ['yeoja','nokdong','palyoung','geogeum','naro'].every(region => window.hyJourneyCardPool(region).every(card => card.grade !== '대신')),
    sevenDungeonPools: ['yeoja','nokdong','palyoung','geogeum','naro'].every(region => window.hyJourneyDungeonEncounters(region).length === 7 && window.hyJourneyDungeonEncounters(region).every(pool => pool.length > 0)),
    repeatableDaesin: Object.values(timeSamples).every(Boolean) && window.hyDaesinRaidStatus('yeoja', new Date('2030-01-02T22:15:00Z')).repeatable === true && !('claimed' in window.hyDaesinRaidStatus('yeoja', new Date('2030-01-02T22:15:00Z'))),
    finalSkillRolls: (() => { const c = window.hyCards[0], T = window.hyFinalTraits, roll = v => window.hyRollFinalSkills(c, () => v); let rare = 0, seed = 7; const rng = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 20000; i++) rare += window.hyRollFinalSkills(c, rng).filter(x => T[x].rare).length; return roll(.9).length === 2 && new Set(roll(.9)).size === 2 && roll(.01).every(x => T[x].rare) && Math.abs(rare / 40000 - .05) < .006; })(),
    scheduledTimesOpen: Object.values(timeSamples).every(Boolean),
  };
});
await page.waitForTimeout(220);
const firstLockedCard = page.locator('#entryList .entry.card-record.locked').first();
await firstLockedCard.click();
await page.waitForTimeout(650);
const silhouetteCodexChecks = await page.evaluate(() => {
  const selected = document.querySelector('#entryList .entry.card-record.locked.active');
  const img = document.querySelector('.codex-locked-preview img');
  const page = document.querySelector('#codexPage');
  const card = window.hyCards.find(item => `card-${item.id}` === selected?.dataset.id);
  const pageText = page?.innerText || '';
  const imageBox = img?.getBoundingClientRect();
  const pageBox = page?.getBoundingClientRect();
  return {
    lockedEntriesVisible: document.querySelectorAll('#entryList .entry.card-record.locked').length > 0,
    silhouetteOnly: !!img && getComputedStyle(img).filter.includes('brightness(0)'),
    imageLoaded: !!img?.complete && img.naturalWidth > 0,
    imageVisible: !!imageBox && !!pageBox && imageBox.width >= 100 && imageBox.height >= 130 && imageBox.left >= pageBox.left && imageBox.right <= pageBox.right && imageBox.top >= pageBox.top && imageBox.bottom <= pageBox.bottom,
    hiddenName: !!card && !pageText.includes(card.name),
    hiddenSkill: !!card && !pageText.includes(card.skill),
    mysteryLabel: pageText.includes('미확인 잡귀'),
  };
});
await page.screenshot({ path: join(root, 'qa-screenshots', '10b-codex-silhouette.png') });
await page.evaluate(() => window.hyRoute('shop', { direct: true }));
await page.locator('#shopCats [data-cat="꾸미기"]').click();
const readabilityChecks = await page.evaluate(() => {
  const px = selector => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
  const height = selector => parseFloat(getComputedStyle(document.querySelector(selector)).height);
  return {
    navText: px('.screen.active .nav button') >= 12,
    sectionLabel: px('.screen.active .section-label') >= 11,
    shopTitle: px('.screen.active .good b') >= 12,
    shopPrice: px('.screen.active .price') >= 10,
    shopArt: height('.screen.active .good .art') >= 95,
  };
});
const shopLayoutChecks = await page.evaluate(() => {
  const card = document.querySelector('#goodsGrid .good');
  const subtitle = card?.querySelector('small');
  const price = card?.querySelector('.price');
  const selectedName = card?.querySelector('b')?.textContent.trim();
  const detailName = document.querySelector('#goodDetail h2')?.textContent.trim();
  const intersects = (a, b) => {
    if (!a || !b) return true;
    const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
    return x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top;
  };
  return {
    cardAndDetailMatch: !!selectedName && selectedName === detailName,
    descriptionPriceClear: !intersects(subtitle, price),
    listPriceWon: /원$/.test(price?.textContent.trim() || ''),
    detailPriceWon: /원$/.test(document.querySelector('#goodDetail .fact .coin')?.textContent.trim() || ''),
    walletWon: [...document.querySelectorAll('.screen.active [data-gold]')].every(el => /원$/.test(el.textContent.trim())),
    cardInsideGrid: !!card && card.getBoundingClientRect().bottom <= document.querySelector('#goodsGrid').getBoundingClientRect().bottom + 1,
  };
});
await page.screenshot({ path: join(root, 'qa-screenshots', '10c-shop-won-layout.png') });
await page.evaluate(() => window.hyRoute('inventory', { direct: true }));
await page.locator('#itemGrid [data-id="water"]').click();
const waterBefore = await page.evaluate(() => Number(window.hyState.itemQty.water || 0));
await page.locator('#useItem').click();
const waterAfter = await page.evaluate(() => Number(window.hyState.itemQty.water || 0));

await goTo('shop');
const goldBefore = await page.evaluate(() => Number(window.hyState.gold || 0));
await page.locator('#buyGood').click();
const goldAfter = await page.evaluate(() => Number(window.hyState.gold || 0));

await page.locator('.screen.active .nav button[data-route="cards"]').click();
if (!await page.locator('#cardGateLayer.open .cg-grades').isVisible()) throw Error('카드 메뉴가 격 고르기 화면으로 열리지 않음');
await page.locator('#cardGateLayer [data-grade]:not(.empty)').first().click();
await page.locator('#cardLoreLayer.open .dz-hero').waitFor();
await closeSkin();
const renderedCards = await page.locator('#cardGrid [data-id]').count();
await page.locator('#cardModeTabs [data-tab="craft"]').click();
const craftOnlyCount = await page.locator('#cardGrid [data-id]').count();
const craftLabels = await page.locator('#cardGrid .craft-only-mark').allTextContents();
await page.evaluate(() => { window.hyState.gold=200000; window.hyState.itemQty.mirror=2; window.hyState.itemQty.paper=40; window.hyState.bossWeeklyMarks={yeoja:['w1','w2','w3','w4'],nokdong:['w1','w2','w3','w4'],palyoung:['w1','w2','w3','w4'],geogeum:['w1','w2','w3','w4'],naro:['w1','w2','w3','w4']}; window.hyRenderCards(); });
await page.locator('#cardGrid [data-id="c088"]').click();
const craftBefore = await page.evaluate(() => ({gold:window.hyState.gold,mirror:window.hyState.itemQty.mirror,paper:window.hyState.itemQty.paper}));
await page.locator('#cardEvolve').click();
const craftAfter = await page.evaluate(() => ({gold:window.hyState.gold,mirror:window.hyState.itemQty.mirror,paper:window.hyState.itemQty.paper,made:window.hyState.craftedCards.includes('c088')}));
await page.locator('.screen.active .nav button[data-route="party"]').click();
await page.locator('#autoParty').click();
const partySize = await page.evaluate(() => window.hyState.party.length);
const partyRosterChecks = await page.evaluate(() => {
  const grid=document.querySelector('#rosterGrid'),head=document.querySelector('.party-side-head'),title=head?.querySelector('b'),fit=head?.querySelector('span');
  const overlap=(a,b)=>{if(!a||!b)return true;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top};
  return {
    multiColumn:getComputedStyle(grid).gridTemplateColumns.split(' ').length>=2,
    headerClear:!overlap(title,fit),
    craftedVisible:!!grid.querySelector('[data-id="c088"]'),
    craftLockedHidden:![...grid.querySelectorAll('[data-id]')].some(el=>['c077','c066','c011','c098'].includes(el.dataset.id)),
    inside:grid.getBoundingClientRect().right<=document.querySelector('.party-side-v6').getBoundingClientRect().right+1,
  };
});
const functionalChecks = {
  inventoryConsume: waterAfter === waterBefore - 1,
  shopPurchase: goldAfter < goldBefore,
  renderedCards: renderedCards > 0,
  craftOnlyCount: craftOnlyCount === 47,
  craftLabels: craftLabels.length === 5 && craftLabels.every(x => x.trim() === '제작'),
  craftTransaction: craftAfter.made && craftAfter.gold === craftBefore.gold - 45000 && craftAfter.mirror === craftBefore.mirror - 1 && craftAfter.paper === craftBefore.paper - 20,
  partySize: partySize === 5,
  partyRoster: Object.values(partyRosterChecks).every(Boolean),
};
const screenGeometry = await page.evaluate(() => {
  const box = selector => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x:r.x, y:r.y, width:r.width, height:r.height, scrollTop:el.scrollTop };
  };
  return {
    viewport:[innerWidth, innerHeight],
    game:box('#game'),
    active:box('.screen.active'),
    topbar:box('.screen.active .topbar'),
    content:box('.screen.active .content'),
    nav:box('.screen.active .nav'),
  };
});
await page.evaluate(() => {
  window.hyState.firstDestination = 'yeojaman';
  window.hySave();
});
await goHome();
await page.locator('.home-action').click();
await page.waitForTimeout(800);
const journeyLinked = await page.locator('#journeyFrame').getAttribute('src');
const journeyActive = await page.locator('.screen.active').getAttribute('data-screen');
try { await page.waitForFunction(() => document.querySelector('#journeyFrame')?.contentDocument?.documentElement?.dataset.partyCount === '5'); }
catch (error) { console.log('Journey context diagnostic:', await page.evaluate(() => { const f=document.querySelector('#journeyFrame'); return {src:f?.src,screen:document.querySelector('.screen.active')?.dataset.screen,frameReady:f?.contentDocument?.readyState,frameData:{...(f?.contentDocument?.documentElement?.dataset||{})},frameText:f?.contentDocument?.body?.innerText?.slice(0,300)}; }), errors); throw error; }
const journeyContextChecks = await page.evaluate(() => { const data=document.querySelector('#journeyFrame')?.contentDocument?.documentElement?.dataset||{}; return { partyCount:data.partyCount, companionManifested:data.companionManifested }; });
const travelHomeLayout = await page.locator('#journeyFrame').contentFrame().locator('#home1').evaluate(el => {
  const r=el.getBoundingClientRect();
  return {inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,touch:r.width>=80&&r.height>=38,label:el.textContent.trim()};
});
await page.locator('#journeyFrame').contentFrame().locator('#home1').click();
await page.waitForSelector('.screen[data-screen="home"].active');
const travelDirectHome = await page.evaluate(() => ({
  screen:document.querySelector('.screen.active')?.dataset.screen,
  frame:document.querySelector('#journeyFrame')?.getAttribute('src'),
}));
await page.evaluate(() => {
  const key='hy-dungeon-flow-v660',saved=JSON.parse(localStorage.getItem(key)||'{}');
  saved._meta={day:{naro:new Date().toLocaleDateString('sv-SE')}};saved.naro={routeDone:true,routeVersion:73,investigationComplete:true,zones:[],clueStates:Array.from({length:3},()=>({observed:true,verified:true,recorded:true,method:'qa',confidence:3}))};
  localStorage.setItem(key,JSON.stringify(saved));
  window.hyState.firstDestination='naro';
  window.hyState.selectedRegion='naro';
  window.hySave();
  document.querySelector('.home-action').click();
});
await page.waitForFunction(() => document.querySelector('#journeyFrame')?.contentDocument?.querySelector('#game')?.dataset.phase === 'dungeon');
const dungeonHomeLayout = await page.locator('#journeyFrame').contentFrame().locator('#home3').evaluate(el => {
  const r=el.getBoundingClientRect(),siblings=[...el.parentElement.querySelectorAll('button')].filter(x=>x!==el&&x.getClientRects().length);
  const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  return {inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,touch:r.width>=120&&r.height>=38,label:el.textContent.trim(),overlap:siblings.some(x=>overlap(r,x.getBoundingClientRect()))};
});
await page.screenshot({ path: join(root, 'qa-screenshots', '10-dungeon-direct-home.png') });
await page.locator('#journeyFrame').contentFrame().locator('#home3').click();
await page.waitForSelector('.screen[data-screen="home"].active');
const dungeonDirectHome = await page.evaluate(() => ({
  screen:document.querySelector('.screen.active')?.dataset.screen,
  frame:document.querySelector('#journeyFrame')?.getAttribute('src'),
}));
await page.evaluate(() => {
  window.hyState.screen = 'journey';
  window.hySave();
  sessionStorage.setItem('hy-title-passed', '1');
});
await page.waitForTimeout(500);
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('.screen[data-screen="home"].active');
const startupRecovery = await page.locator('.screen.active').getAttribute('data-screen');
const report = {
  ...result,
  layoutChecks,
  titleStabilityChecks,
  homeHitGeometry,
  readabilityChecks,
  shopLayoutChecks,
  internalHeadersPassed: internalHeaderChecks.every(Boolean),
  minimumFontsPassed: minimumFontChecks.every(x => x.offenders.length === 0),
  minimumFontChecks,
  cardPresentationChecks,
  cardFilterChecks,
  recordTaxonomyChecks,
  gradeCodexChecks,
  silhouetteCodexChecks,
  utilityChecksPassed: utilityChecks.every(Boolean),
  utilityFontChecksPassed: utilityFontChecks.every(Boolean),
  routeFailures,
  journeyLinked,
  journeyActive,
  journeyContextChecks,
  travelHomeLayout,
  travelDirectHome,
  dungeonHomeLayout,
  dungeonDirectHome,
  startupRecovery,
  functionalChecks,
  partyRosterChecks,
  screenGeometry,
  cinematicCount,
  consoleErrorCount: errors.length,
  errors,
};
await writeFile(join(root, 'qa-screenshots', 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
server.close();
console.log(JSON.stringify(report));
if (
  result.cards !== 125 ||
  result.duplicateIds !== 0 ||
  !result.skillRule ||
  !Object.values(layoutChecks).every(Boolean) ||
  !Object.entries(titleStabilityChecks).filter(([key]) => key !== 'targets').every(([,value]) => value === true) ||
  !homeHitGeometry.aligned ||
  !homeHitGeometry.separated ||
  !Object.values(readabilityChecks).every(Boolean) ||
  !Object.values(shopLayoutChecks).every(Boolean) ||
  !internalHeaderChecks.every(Boolean) ||
  !minimumFontChecks.every(x => x.offenders.length === 0) ||
  !cardPresentationChecks.galleryScale ||
  !cardPresentationChecks.twoColumnCatalog ||
  !cardPresentationChecks.filterCollapsed ||
  !Object.values(cardFilterChecks).every(Boolean) ||
  !cardPresentationChecks.controlsClear ||
  !Object.values(recordTaxonomyChecks).every(Boolean) ||
  !Object.entries(gradeCodexChecks).filter(([key]) => key !== 'counts').every(([,value]) => value === true) ||
  !Object.values(silhouetteCodexChecks).every(Boolean) ||
  !utilityChecks.every(Boolean) ||
  !utilityFontChecks.every(Boolean) ||
  routeFailures.length !== 0 ||
  journeyActive !== 'journey' ||
  !journeyLinked?.includes('admin/dungeon-flow.html') ||
  journeyContextChecks.partyCount !== '5' ||
  journeyContextChecks.companionManifested !== 'true' ||
  !travelHomeLayout.inside || !travelHomeLayout.touch || travelHomeLayout.label !== '메인으로' ||
  travelDirectHome.screen !== 'home' || travelDirectHome.frame !== null ||
  !dungeonHomeLayout.inside || !dungeonHomeLayout.touch || dungeonHomeLayout.overlap || dungeonHomeLayout.label !== '메인으로 나가기' ||
  dungeonDirectHome.screen !== 'home' || dungeonDirectHome.frame !== null ||
  startupRecovery !== 'home' ||
  !Object.values(functionalChecks).every(Boolean) ||
  cinematicCount !== 0 ||
  errors.length !== 0
) process.exit(1);
