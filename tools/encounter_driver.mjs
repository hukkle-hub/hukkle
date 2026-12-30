/* 만남 화면을 사람처럼 끝까지 진행한다. ctx 는 page 또는 frame. want: 대화에서 고를 값, manual: 매듭을 직접 풀기 */
export async function playEncounter(ctx, page, o = {}) {
  const log = [], L = '#enc '; let idle = 0, talkPick = { ...{ talk: 1, again: 1, send: 1 }, ...(o.pick || {}) };
  for (let n = 0; n < 1200; n++) {
    const v = await ctx.evaluate(() => window.HYEncounter?.view() || null); if (!v) { if (log.length || idle++ > (o.wait || 12)) return log; await page.waitForTimeout(100); continue; }
    if (log.at(-1) !== v.step) { log.push(v.step); if (o.shot) { await page.waitForTimeout(260); await page.screenshot({ path: `${o.shot}-${log.length}-${v.step}.png` }); } }
    if (v.step === 'menu' && log.length > 1) return log; // 연습을 한 바퀴 마치고 차례로 돌아왔다
    const click = s => ctx.locator(L + s).first().click({ timeout: 1500 }).catch(() => {});
    if (v.choices?.length) { const c = v.choices.find(x => talkPick[x]) || v.choices[0]; await click(`[data-pick="${c}"]`); }
    else if (v.step === 'fight') { if (v.busy || v.over) { await page.waitForTimeout(40); continue; } const c = o.lose ? null : (v.cards.find(x => x.ready && (!v.need || x.kind === v.need))); if (o.lose) { const bad = v.cards.find(x => x.ready && x.kind !== v.need); await click(bad ? `.hand [data-card="${bad.id}"]` : '.block'); } else await click(c ? `.hand [data-card="${c.id}"]` : '.block'); }
    else if (v.step === 'call' && o.manual) { await ctx.evaluate(() => new Promise(done => { let ready = true; const t = setInterval(() => { const v = window.HYEncounter.view(); if (v?.step !== 'call') { clearInterval(t); return done(); } if (v.beat < .5) ready = true; if (ready && v.beat > .93 && v.beat < 1.1) { ready = false; document.querySelector('#enc .bell').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } if (document.querySelectorAll('#enc .tally .y,#enc .tally .n').length === 6) { clearInterval(t); done(); } }, 8); })); log.bell = await ctx.evaluate(() => document.querySelectorAll('#enc .tally .y').length); await page.waitForTimeout(1300); }
    else if (v.step === 'call') { if (o.easyAll !== false) await click('.easy'); await page.waitForTimeout(120); }
    else if (v.step === 'raise' && o.manual) { const b = await ctx.locator(L + '.lift').boundingBox(), x = b.x + b.width / 2; await page.mouse.move(x, b.y + b.height - 20); await page.mouse.down(); for (let i = 1; i <= 20; i++) await page.mouse.move(x, b.y + b.height - 20 - i * b.height * .8 / 20); await page.mouse.up(); await page.waitForTimeout(800); }
    else if (v.step === 'knots' && o.manual) { const b = await ctx.locator(L + '.knot').nth(v.knot).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1080); await page.mouse.up(); await page.waitForTimeout(60); if ((await ctx.evaluate(() => window.HYEncounter.view()?.knot)) === 7) { log.jeong = await ctx.evaluate(() => window.HYEncounter.view()?.jeong); await page.waitForTimeout(900); } }
    else if (v.step === 'wash' && o.manual) { const b = await ctx.locator(L + '.wash').boundingBox(); await page.mouse.move(b.x + 30, b.y + 40); await page.mouse.down(); for (let i = 0; i < 16; i++) await page.mouse.move(b.x + (i % 2 ? b.width - 30 : 30), b.y + 40 + i * 12, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(800); }
    else if (v.step === 'road' && o.manual) { log.rate = v.rate; const b = await ctx.locator(L + '.road').boundingBox(), x = b.x + b.width / 2; await page.mouse.move(x, b.y + b.height - 6); await page.mouse.down(); for (let i = 1; i <= 24; i++) await page.mouse.move(x, b.y + b.height - i * b.height / 24); await page.mouse.up(); await page.waitForTimeout(800); }
    else if (['raise', 'knots', 'wash', 'road'].includes(v.step)) { if (v.step === 'road') log.rate = v.rate; await click('.easy'); await page.waitForTimeout(80); }
    else if (v.tap) await click('.talk'); else if (v.step === 'end') { log.end = await ctx.locator(L + '.end h2').textContent().catch(() => ''); await click('.end .wide'); } else await page.waitForTimeout(50);
  }
  throw new Error('만남이 끝나지 않음 ' + log.join('>'));
}

/* 보스 굿거리. mode: skip 건너뛰기, good 잘하기, taboo 금기 어기기 */
export async function playRite(ctx, page, mode = 'skip', shot = '') {
  const L = '#enc ', V = () => ctx.evaluate(() => window.HYEncounter?.view() || null); if (mode === 'skip') { await ctx.locator(L + '.easy').click({ timeout: 4000 }); return 'skip'; }
  await ctx.locator(L + '[data-pick="start"]').click({ timeout: 4000 }); let baited = mode !== 'taboo', shots = 0; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const v = await V(); if (!v) return 'done'; if (v.tap) { if (shot) await page.screenshot({ path: shot + '-end.png' }); const text = await ctx.locator(L + '.talk').textContent(); await ctx.locator(L + '.talk').click(); return text; }
    if (shot && !shots && Date.now() - t0 > 1500) { shots = 1; await page.screenshot({ path: shot + '.png' }); }
    if (!baited && await ctx.locator(L + '.bait').count()) { await ctx.locator(L + '.bait').click(); baited = true; }
    if (v.play === 'hold' && v.knot < 5) { const b = await ctx.locator(L + '.knot').nth(v.knot).boundingBox(); if (!b) continue; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1060); await page.mouse.up(); }
    else if (v.play === 'catch') { if (v.x > 40 && v.x < 60) await ctx.evaluate(() => { const x = window.HYEncounter.view()?.x; if (Math.abs(x - 50) < 11) document.querySelector('#enc .act').click(); }); }
    else if (v.want?.length) await ctx.evaluate(() => { const w = window.HYEncounter.view()?.want; if (w?.length) document.querySelector(`#enc [data-n="${w[0]}"]`).click(); });
    else if (v.play === 'steer' && v.aim) { const b = await ctx.locator(L + '.lane').boundingBox(); if (b) await page.mouse.move(b.x + v.aim * b.width, b.y + b.height * .8); }
    await page.waitForTimeout(v.play === 'catch' ? 12 : 30);
  }
  throw new Error('굿거리가 끝나지 않음');
}
/* 다른 검사에서 굿거리가 열리면 저절로 건너뛴다 */
export const autoSkipRite = page => page.addInitScript(() => setInterval(() => { if (window.HYEncounter?.view()?.step === 'rite') document.querySelector('#enc .easy')?.click(); }, 150));
