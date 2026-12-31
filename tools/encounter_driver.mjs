/* 만남 화면을 사람처럼 끝까지 진행한다. ctx 는 page 또는 frame. 굿은 아인이 알아서 하므로 지켜보기만 한다 */
export async function playEncounter(ctx, page, o = {}) {
  const log = [], L = '#enc '; let idle = 0, talkPick = { ...{ again: 1 }, ...(o.pick || {}) };
  for (let n = 0; n < 1200; n++) {
    const v = await ctx.evaluate(() => window.HYEncounter?.view() || null); if (!v) { if (log.length || idle++ > (o.wait || 12)) return log; await page.waitForTimeout(100); continue; }
    if (log.at(-1) !== v.step) { log.push(v.step); if (o.shot) { await page.waitForTimeout(260); await page.screenshot({ path: `${o.shot}-${log.length}-${v.step}.png` }); } }
    const click = s => ctx.locator(L + s).first().click({ timeout: 1500 }).catch(() => {});
    if (v.want) log.wish = v.want;
    if (v.choices?.length) { const c = v.choices.find(x => talkPick[x]) || v.choices[0]; await click(`[data-pick="${c}"]`); }
    else if (v.step === 'fight') { if (v.busy || v.over) { await page.waitForTimeout(40); continue; } const c = o.lose ? null : (v.cards.find(x => x.ready && (!v.need || x.kind === v.need))); if (o.lose) { const bad = v.cards.find(x => x.ready && x.kind !== v.need); await click(bad ? `.hand [data-card="${bad.id}"]` : '.block'); } else await click(c ? `.hand [data-card="${c.id}"]` : '.block'); }
    else if (v.tap) await click('.talk');
    else if (v.step === 'end') { log.rate = v.rate; log.end = await ctx.locator(L + '.end h2').textContent().catch(() => ''); await click('.end .wide'); } else await page.waitForTimeout(50);
  }
  throw new Error('만남이 끝나지 않음 ' + log.join('>'));
}
