/* 신명과 합굿: 이긴 수마다 신명이 저절로 차고, 가득 차면 단추 한 번으로 다섯 카드가 함께 나선다.
   바꿔 끼울 값은 HY_JANGDAN 에만 있다. */
window.HY_JANGDAN = {
  regions: ['yeoja', 'nokdong', 'palyoung', 'geogeum', 'naro'], // 합굿을 쓰는 보스
  gain: { win: 20, strong: 34, lose: 6 },   // 신명: 이긴 수 · 강수를 꺾은 수 · 밀리거나 버틴 수
  together: .8,                             // 합굿 한 번의 피해 (매듭 한 겹의 비율)
  name: '합굿', gauge: '신명'
};
(() => {
  'use strict';
  const C = window.HY_JANGDAN, wait = ms => new Promise(r => setTimeout(r, ms));
  class Jangdan {
    constructor(battle) { this.b = battle; this.value = 0; }
    get on() { return !!(this.b.running && this.b.tall && !this.b.reduced && C.regions.includes(this.b.region)); }
    mount() {
      this.free(); this.value = 0; if (!this.on) return; const e = this.el = document.createElement('button'); e.type = 'button'; e.className = 'jd-gauge'; e.innerHTML = `<i><u></u></i><b>${C.gauge}</b>`; e.setAttribute('aria-label', `${C.gauge} 0%`); e.disabled = true;
      e.onclick = () => { if (this.value >= 100 && !this.playing) this.onfull?.(); }; this.b.root.append(e); this.b.game.classList.add('cb-jangdan'); this.show();
    }
    free() { this.el?.remove(); this.el = null; this.b.game.classList.remove('cb-jangdan'); }
    show() { const e = this.el; if (!e) return; const v = Math.min(100, this.value), full = v >= 100; e.style.setProperty('--v', v / 100); e.classList.toggle('full', full); e.disabled = !full || !!this.lock; e.querySelector('b').textContent = full ? C.name : C.gauge; e.setAttribute('aria-label', full ? `${C.name} 시작` : `${C.gauge} ${v}%`); }
    busy(v) { this.lock = v; this.show(); }
    /* 수가 끝날 때마다 신명이 저절로 찬다 */
    fill(won, strong) { if (!this.on) return; const full = this.value >= 100; this.value = Math.min(100, this.value + (won ? strong ? C.gain.strong : C.gain.win : C.gain.lose)); this.show(); if (!full && this.value >= 100) window.HYSfx?.play('gong', .7); }
    /* 합굿: 다섯 두루마리가 아인 뒤로 펼쳐지고, 그림의 색이 차례로 보스에게 날아간다 */
    async together(cards) {
      const b = this.b; if (!this.on) { this.value = 0; return; } this.value = 0; this.playing = true; this.show(); const W = b.board.clientWidth, H = b.board.clientHeight, fx = b.query('.cb-clash'), n = cards.length, S = window.HYSfx, TI = { 당: [1, .80, .46], 물: [.50, .76, 1], 저승: [.80, .62, 1] };
      b.game.classList.add('cb-together'); const t = document.createElement('div'); t.className = 'jd-title'; t.textContent = C.name; b.board.append(t); S?.play('gong'); b.lens?.push(1.6);
      const put = (x, y, s, r) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, go = (e, k, ms, ease = 'cubic-bezier(.2,.8,.2,1)') => e.animate(k, { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => {});
      const base = Math.min(W, 640), items = cards.map((c, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, x = W / 2 + u * base * .385, y = H * .50 + u * u * H * .055, r = u * 13, e = document.createElement('div'), roll = c.scroll; e.className = 'cb-champ' + (roll ? ' scr' : ''); e.innerHTML = roll ? `<div class="scr-open" style="--ms:420ms"><img class="p" src="${roll.pic}" alt=""><img class="m" src="${roll.mount}" alt=""></div><i style="--ms:420ms;background-image:url('${roll.half}')"></i>` : `<img src="${c.img}" alt="">`; fx.append(e); const from = document.querySelector(`#skillGrid [data-card="${c.id}"]`), p = from ? b.point(from) : { x: W / 2, y: H * .9 }; return { c, e, x, y, r, p, s: base / 640 * .62 + .06 }; });
      items.forEach((o, i) => { o.e.style.zIndex = 3 - Math.abs(i - (n - 1) / 2) | 0; go(o.e, [{ transform: put(o.p.x, o.p.y, .3, 0), opacity: 0 }, { transform: put(o.x, o.y, o.s, o.r), opacity: 1 }], 520); }); await wait(820); if (!b.running) return this.close(items, t);
      const bx = b.bossBox.x, by = H * .36, boss = b.query('.cb-bossfig');
      await Promise.all(items.map(async (o, i) => { await wait(i * 170); if (!b.running) return; const f = TI[o.c.faction] ? o.c.faction : '당', g = document.createElement('div'); g.className = 'cb-champ scr-soul'; g.innerHTML = `<img src="${o.c.scroll?.pic || o.c.img}" alt="">`; fx.append(g); o.e.animate([{ filter: 'brightness(1.7)' }, { filter: 'brightness(.75) saturate(.4)' }], { duration: 420, fill: 'forwards' }); await go(g, [{ transform: put(o.x, o.y, o.s, o.r), opacity: .95, filter: 'brightness(1.5)' }, { transform: put((o.x + bx) / 2, (o.y + by) / 2, o.s * .9, o.r / 2), opacity: .85, filter: 'brightness(1.9) blur(2px)', offset: .6 }, { transform: put(bx, by, .42, 0), opacity: 0, filter: 'brightness(3) blur(9px)' }], 360, 'cubic-bezier(.5,0,.9,.6)'); g.remove(); if (!b.running) return; b.rig?.hit(TI[f], .55 + i * .2); S?.play(i === n - 1 ? 'hit' : 'rim', .8); if (i === n - 1) { b.fxc?.drum(bx, by, f, true); b.fxc?.loosen(bx, by, f); b.lens?.hit('strike', bx, by, f, true); S?.play('gong'); } else b.fxc?.glow(bx, by, W * .5, f, 320, .35); if (!b.rig?.on) { boss.classList.remove('pulse'); void boss.offsetWidth; boss.classList.add('pulse'); } }));
      await wait(260); items.forEach(o => { o.e.classList.add('close'); go(o.e, [{ transform: put(o.x, o.y, o.s, o.r), opacity: 1 }, { transform: put(o.p.x, o.p.y, .3, 0), opacity: 0 }], 380, 'cubic-bezier(.6,0,.8,.5)'); }); await wait(400); this.close(items, t);
    }
    close(items, t) { items.forEach(o => o.e.remove()); t.remove(); this.playing = false; this.b.game.classList.remove('cb-together'); this.show(); }
  }
  window.HYJangdanPlay = Jangdan;
})();
