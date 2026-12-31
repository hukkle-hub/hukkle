/* Card presentation only. The dungeon owns turns, seven knots, saves and rewards.
 * v90 — 재대면은 그림자극으로 그린다 (2026-10-15 결정). 무대는 shadow-stage-v90.js가 그리고, 여기서는 신호만 넘긴다.
 *   막이 없는 환경(스크립트 누락 등)에서는 v89 층 구도로 물러선다.
 * v89 — 재대면은 층 구도로 그린다 (2026-10-14 결정 D1·D3).
 *   먼 띠 → 안개 → 중간 띠 → 보스(정지) → 합 공간 → 가까운 띠 → 안개 → 아인(뒷모습) · 동행자 → HUD
 *   보스는 움직이지 않는다. 맞으면 명멸만 한다. 효과는 구운 아틀라스(burst·framebreak·rise·fog)만 쓴다.
 *   첫 대면(얼굴 없는 기척)은 v85 카드 화면 그대로. */
(() => {
  'use strict';
  const art = '../assets/';
  const L = art + 'battle-v89/';
  /* 지역별 무대 — feet: 보스 발끝 위치(배경 그림 높이 비율), grade: 여행 배경을 밤 톤으로 누르는 보정.
   * 녹동항 외 4곳은 전투 전용 배경이 오기 전까지 여행 배경을 임시로 쓴다. */
  const STAGE = {
    nokdong:  { feet: .64, grade: 'none' },
    yeoja:    { feet: .74, grade: 'brightness(.46) saturate(.55) contrast(1.08)' },
    palyoung: { feet: .74, grade: 'brightness(.44) saturate(.55) contrast(1.08)' },
    geogeum:  { feet: .76, grade: 'brightness(.46) saturate(.55) contrast(1.08)' },
    naro:     { feet: .72, grade: 'brightness(.46) saturate(.55) contrast(1.08)' }
  };
  /* 배경 제거가 깔끔하게 된 7성 동행자 최종 그림 (v89에 동봉). 없으면 동행자는 컷인으로만 나온다. */
  const COMPANION_CUTS = new Set(window.HY_COMPANION_CUTS || []);
  const POSE = { idle: 0, guard: 1, strike: 2, block: 3, hit: 4, break: 5, any: 3 };
  const FX = { burst: [art + 'fx/burst.webp', 22, 224, 224], brk: [art + 'fx/framebreak.webp', 20, 112, 176], rise: [art + 'fx/rise.webp', 20, 128, 256] };
  const backgrounds = {
    yeoja: 'travel-v78/yeojaman-golden-road.webp', nokdong: 'battle-v82/nokdong-arena.png',
    palyoung: 'travel-v78/palyoung-eight-peaks.webp', geogeum: 'travel-v78/geogeum-bridge-coast.webp',
    naro: 'travel-v78/naro-space-harbor.webp'
  };
  /* 세로 전투 화면(v97). 그림은 assets/battle-v97 에서 바꾼다. 배치는 battle-v97.css.
   * 화면은 전투를 떠나지 않는다. 아인은 등을 보이고 앞에 서서 멀리 있는 보스를 마주 보며 굿을 하고, 매듭이 풀리면 그 기운이 보스에게 건너가며 다음 동작으로 이어진다.
   * art 그림, flip 좌우 뒤집기(늘 보스 쪽을 본다), hand 기운이 나가는 손의 자리(그림 안 0~1), tint 기운의 빛 */
  const N = art + 'battle-v97/';
  const RITE = [
    { id: 'call', name: '부르기', art: 'back-call.webp', hand: [.65, .20], tint: '당' },
    { id: 'raise', name: '넋 올리기', art: 'back-raise.webp', hand: [.68, .18], tint: '당' },
    { id: 'knots', name: '고풀이', art: 'back-knots.webp', hand: [.83, .46], tint: '흰' },
    { id: 'wash', name: '씻기기', art: 'back-wash.webp', hand: [.67, .18], tint: '물' },
    { id: 'road', name: '길 닦기', art: 'back-road.webp', hand: [.50, .14], tint: '흰' }
  ];
  /* 보스를 세우는 자리: 키(화면 높이 대비), 가로 중심, 머리 위치. atk 는 덤벼드는 그림의 키 */
  /* h 보스 키, x 가운데, y 머리 위 여백 (화면 비율). 화면을 채우도록 어깨가 양옆에 닿을 만큼 세운다 */
  const FIT = { yeoja: { h: .93, x: .53, y: .100, atk: 1.05 }, nokdong: { h: .93, x: .54, y: .100, atk: 1.05 }, palyoung: { h: .90, x: .54, y: .085, atk: 1.02 }, geogeum: { h: .93, x: .52, y: .085, atk: 1.05 }, naro: { h: .84, x: .53, y: .110, atk: 1.05 } };
  const RITE_IMG = RITE.map(x => { const i = new Image(); i.src = N + x.art; return i; });
  const ICON = { strike: '<svg viewBox="0 0 24 24"><path d="M4 20 16 8m-9 9-3-3m6 0 9-10 1 1-10 9" /></svg>', guard: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/></svg>', break: '<svg viewBox="0 0 24 24"><path d="M13 3 6 13h5l-1 8 8-11h-5z"/></svg>' };
  class CardBattle {
    constructor(root) {
      this.root = root;
      this.game = root.closest('#game');
      this.running = false;
      this.failed = [];
      this.routes = new Set();
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.board = document.createElement('div');
      this.board.className = 'cb-board';
      this.board.innerHTML = '<div class="cb-landscape"></div><article class="cb-boss" aria-label="보스 카드"><img alt=""><div class="cb-boss-footer"><small>남은 매듭</small><b class="cb-knots">7 / 7</b><div class="cb-progress"><i></i></div></div></article><article class="cb-resolve" aria-hidden="true"><img alt=""><div><small></small><b></b></div></article><output class="cb-verdict" aria-live="polite"></output><section class="cb-cutin" aria-hidden="true"><img alt=""><div><small>일곱 번째 기록 · 최종 현현</small><h2></h2><p></p></div></section>';
      root.prepend(this.board);
      this.stage = document.createElement('div');
      this.stage.className = 'cb-stage';
      this.stage.innerHTML = '<div class="cb-scene"></div><div class="cb-l far"><img alt=""></div><div class="cb-fog back"></div><div class="cb-l mid"><img alt=""></div><div class="cb-bossfig"><img alt=""><img class="atk" alt="" aria-hidden="true"></div><div class="cb-mist m1"></div><div class="cb-mist m2"></div><div class="cb-clash"></div><div class="cb-side" aria-hidden="true">' + RITE.map((r, i) => `<img alt="" class="${i ? '' : 'on'}" data-src="${N}${r.art}">`).join('') + '<b></b></div><div class="cb-l near"><img alt=""></div><div class="cb-fog front"></div><div class="cb-ain"><img alt="아인"></div><div class="cb-companion"><img alt=""></div><div class="cb-fx"></div>';
      this.board.prepend(this.stage);
      this.shadow = window.HYShadowStage ? new window.HYShadowStage(this.stage) : null;
      this.ro = new ResizeObserver(() => this.layout());
      this.ro.observe(this.board);
      this.challenge = document.createElement('article');
      this.challenge.className = 'cb-challenge';
      this.challenge.innerHTML = '<small></small><b></b><p></p>';
      this.board.append(this.challenge);
      this.controls = document.createElement('div');
      this.controls.className = 'cb-controls';
      this.controls.innerHTML = '<button type="button" class="cb-motion" aria-pressed="false">연출 간소화</button><button type="button" class="cb-exit" aria-label="메인으로">메인으로</button>';
      root.append(this.controls);
      const medal = document.createElement('div'); medal.className = 'cb-medal'; medal.setAttribute('aria-hidden', 'true'); medal.innerHTML = `<span><img src="${N}ain-focus.webp" alt=""></span><em></em><i>${'<u></u>'.repeat(5)}</i>`; root.append(medal);
      this.fxc = window.HYBattleFx ? new window.HYBattleFx(this.query('.cb-fx')) : null;
      /* 보스: 그림을 입체 그물에 입혀 움직인다(boss-rig.js). 안 되는 기기에서는 그림 그대로 둔다 */
      this.rig = window.HYBossRig ? new window.HYBossRig(this.query('.cb-bossfig')) : null; if (this.rig) this.query('.cb-bossfig').rig = this.rig;
      this.jang = window.HYJangdanPlay ? new window.HYJangdanPlay(this) : null;
      /* 카메라 앞 층. 깊이: 하늘 < 보스 < 아인 < 렌즈 */
      this.lens = this.fxc ? new window.HYBattleFx.Lens(this.stage, [[this.query('.cb-scene'), .45], [this.query('.cb-bossfig'), .8, '-50%'], [this.query('.cb-side'), 1.7, '-50%']]) : null;
      this.controls.querySelector('.cb-motion').onclick = () => {
        this.reduced = !this.reduced;
        this.updateMotion();
      };
      this.controls.querySelector('.cb-exit').onclick = () => {
        this.stop();
        document.querySelector('#home5').click();
      };
      this.observer = new MutationObserver(() => {
        if (this.running && (this.game.dataset.phase !== 'boss' || !root.classList.contains('active'))) this.stop();
      });
      this.observer.observe(this.game, { attributes: true, attributeFilter: ['data-phase'] });
      this.observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      addEventListener('pagehide', () => this.stop());
      this.updateMotion();
    }
    hand() { return RITE[Math.max(0, this.riteStep || 0)].hand; }
    query(s) { return this.board.querySelector(s); }
    /* 띠 세 장을 한 장의 그림처럼 맞춘다. 그림은 가로 106%로 깔고, 화면비가 달라도 띠의 상대 위치는 그대로 둔다. */
    layout() {
      if (!this.layered) return;
      const W = this.board.clientWidth, H = this.board.clientHeight; if (!W || !H) return;
      if (H > W) {
        // 올려다보는 구도: 배경은 높이에 맞춰 좌우를 자르고, 보스는 발이 손패 뒤로 내려갈 만큼 크게 세운다.
        const bgH = H * .66, bgW = bgH * 1920 / 1080;
        for (const [sel, y0] of [['.cb-l.far', 0], ['.cb-l.mid', .30], ['.cb-l.near', .58]]) {
          const e = this.query(sel); e.style.top = `${H * .04 + y0 * bgH}px`; e.style.width = `${bgW}px`; e.style.left = `${-(bgW - W) / 2}px`;
        }
        const big = this.query('.cb-bossfig'); const f = FIT[this.region] || FIT.yeoja; big.style.height = `${H * f.h}px`; big.style.top = `${H * f.y}px`; big.style.left = `${f.x * 100}%`; big.style.setProperty('--atk', `${f.atk / f.h * 100}%`);
        this.bossBox = { x: W * f.x, y: H * .36 }; this.rig?.fit();
        return;
      }
      const imgW = W * 1.06, imgH = imgW * 1080 / 1920, top = (H - imgH) * .55;
      const place = (sel, y0) => { const e = this.query(sel); e.style.top = `${top + y0 * imgH}px`; e.style.width = `${imgW}px`; e.style.left = `${-(imgW - W) / 2}px`; };
      place('.cb-l.far', 0); place('.cb-l.mid', .30); place('.cb-l.near', .58);
      const cfg = STAGE[this.region] || STAGE.nokdong, feet = top + cfg.feet * imgH, bh = Math.min(H * .58, feet * .92);
      const boss = this.query('.cb-bossfig'); boss.style.height = `${bh}px`; boss.style.top = `${feet - bh}px`;
      this.bossBox = { x: this.bossBox.x, y: feet - bh * .62 };
    }
    pose(name) { const i = this.query('.cb-ain img'); const n = POSE[name] ?? 0; if (!this.tall) i.src = `${L}ain-${n}.webp`; }
    /* 매듭이 풀릴 때마다 다음 동작으로: 부르기 → 넋 올리기 → 고풀이(셋) → 씻기기 → 길 닦기 */
    rite(released, quiet) {
      const k = [0, 1, 2, 2, 2, 3, 4, 4][Math.max(0, Math.min(7, released))], m = this.root.querySelector('.cb-medal'); if (!m) return;
      m.querySelector('em').textContent = RITE[k].name; m.querySelectorAll('u').forEach((u, i) => { u.className = i < k ? 'ok' : i === k ? 'on' : ''; });
      const up = !quiet && this.tall && released > (this.released || 0); this.released = released; if (!this.tall) return;
      const W = this.board.clientWidth, H = this.board.clientHeight, S = this.query('.cb-side');
      /* 매듭이 풀린다: 아인의 손에서 나온 기운이 보스에게 닿고, 거기서 매듭이 풀려 오른다. 화면은 그대로 보스를 본다 */
      if (up && !this.reduced) { const m = RITE[Math.max(0, this.riteStep)], b = S.getBoundingClientRect(), o = this.board.getBoundingClientRect(); S.classList.remove('cast'); void S.offsetWidth; S.classList.add('cast'); this.fxc?.send(b.left - o.left + b.width * m.hand[0], b.top - o.top + b.height * m.hand[1], this.bossBox.x, H * .36, m.tint, m.id); window.HYSfx?.play(m.id === 'call' ? 'bell' : 'small', .6); setTimeout(() => this.running && (this.fxc?.loosen(this.bossBox.x, H * .36, m.tint), this.lens?.untie(this.bossBox.x, H * .36, m.tint)), 430); }
      if (k === this.riteStep) return; this.riteStep = k; clearTimeout(this.cutTimer);
      /* 다섯 자세를 미리 겹쳐 두고 앞의 것이 채 사라지기 전에 다음이 나타난다 */
      const put = () => { S.querySelectorAll('img').forEach((im, i) => im.classList.toggle('on', i === k)); S.dataset.id = RITE[k].id; S.querySelector('b').textContent = RITE[k].name; S.classList.remove('swap'); void S.offsetWidth; S.classList.add('swap'); };
      if (up && !this.reduced) this.cutTimer = setTimeout(put, 900); else put();
    }
    /* 카드 안쪽 표시: 수의 그림 */
    dress() {
      if (!this.tall) return;
      document.querySelectorAll('#skillGrid .battle-skill[data-card]').forEach(b => {
        const k = b.dataset.skill;
        let e = b.querySelector('.cb-kind'); if (!e) { e = document.createElement('span'); e.className = 'cb-kind'; b.append(e); } if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = ICON[k] || ''; }
      });
      const log = document.querySelector('#combatLog'); if (log && log.textContent !== this.said) { this.said = log.textContent; log.classList.remove('said'); void log.offsetWidth; log.classList.add('said'); }
      const hp = document.querySelector('#playerHpBar'), m = this.root.querySelector('.cb-medal'); if (hp && m) m.style.setProperty('--hp', hp.style.width || '100%'); if (hp && this.lens) this.lens.hurt = Math.max(0, Math.min(1, (45 - (parseFloat(hp.style.width) || 100)) / 40));
    }
    /* 카드가 아인 곁에 펼쳐지는 동안 장단을 받는다. playTall 이 그 카드를 이어서 쓴다 */
    async cue({ card, block, strong, skill }) {
      if (!this.jang?.on) return null; const e = this.champ(card, block, skill, 340), W = this.board.clientWidth, H = this.board.clientHeight, btn = card && document.querySelector(`#skillGrid [data-card="${card.id}"]`), from = btn ? this.point(btn) : { x: W * .5, y: H * .86 }, put = (x, y, s, r) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`;
      btn?.classList.add('cb-gone'); e.animate([{ transform: put(from.x, from.y, .52, 0), opacity: .5 }, { transform: put(W * .77, H * .57, .80, 5), opacity: 1, offset: .7 }, { transform: put(W * .77, H * .57 + 8, .78, 4), opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      if (this.rig?.on) { this.rig.s.lean.to = .20; this.rig.s.glow.to = 1; } this.cued = e; const r = await this.jang.listen(strong); if (!this.running) { e.remove(); this.cued = null; } return r;
    }
    champ(card, block, skill, ms) {
      const e = document.createElement('div'), roll = !block && card?.scroll; e.className = 'cb-champ' + (block ? ' block' : roll ? ' scr' : '');
      e.innerHTML = block ? `<img src="${N}ain-focus.webp" alt=""><b>버티기</b>` : roll ? `<div class="scr-open" style="--ms:${ms}ms"><img class="p" src="${roll.pic}" alt=""><img class="m" src="${roll.mount}" alt=""></div><i style="--ms:${ms}ms;background-image:url('${roll.half}')"></i>` : `<img src="${card?.img || ''}" alt=""><b>${skill || ''}</b>`; this.query('.cb-clash').append(e); return e;
    }
    async playTall({ card, skill, won, critical, intent, challenge, strong, block, ms, kind }) {
      const dur = this.reduced ? 260 : Math.max(980, (ms || 1300) * .92), W = this.board.clientWidth, H = this.board.clientHeight, fx = this.query('.cb-clash'), boss = this.query('.cb-bossfig'), wait = t => new Promise(r => setTimeout(r, t));
      this.root.dataset.cardAction = won ? 'win' : 'lose'; this.challenge.querySelector('small').textContent = strong ? '보스가 낸 카드 · 강수' : '보스가 낸 카드'; this.challenge.querySelector('b').textContent = intent || ''; this.challenge.querySelector('p').textContent = challenge || '';
      const btn = card && document.querySelector(`#skillGrid [data-card="${card.id}"]`), from = btn ? this.point(btn) : { x: W * .5, y: H * .86 }, cx = W * .5, cy = H * .43;
      const cued = this.cued; this.cued = null; const roll = !block && card?.scroll, e = cued || this.champ(card, block, skill, Math.round(dur * .30)); if (btn) btn.classList.add('cb-gone');
      const put = (x, y, s, r) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`;
      /* 손패에서 나와 아인 곁에 섰다가, 멀리 있는 보스에게 날아가며 작아진다. 밀리면 가다가 이쪽으로 튕겨 나온다 */
      const bx = this.bossBox.x, by = H * .33, sx = W * .77, sy = H * .57;
      if (!cued) await e.animate([{ transform: put(from.x, from.y, .52, 0), opacity: .5 }, { transform: put(sx, sy, .80, 5), opacity: 1, offset: .62 }, { transform: put(sx, sy + 8, .78, 4), opacity: 1 }], { duration: dur * .34, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.catch(() => {}); if (!this.running) return e.remove();
      boss.classList.remove('lunge'); boss.classList.add('rush'); if (!this.reduced) this.lens?.push(won ? .5 : 1.2); if (!won) { void boss.offsetWidth; boss.classList.add('lunge'); }
      /* 두루마리는 아인 곁에 펼쳐진 채 남고, 그림의 색만 보스에게 날아간다 */
      if (roll) { if (won) { const g = document.createElement('div'); g.className = 'cb-champ scr-soul'; g.innerHTML = `<img src="${roll.pic}" alt="">`; fx.append(g); e.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)', offset: .3 }, { filter: 'brightness(.8) saturate(.35)' }], { duration: dur * .3, fill: 'forwards' }); await g.animate([{ transform: put(sx, sy + 8, .78, 4), opacity: .9, filter: 'blur(0) brightness(1.3)' }, { transform: put(bx + W * .1, H * .42, .74, -5), opacity: .75, filter: 'blur(3px) brightness(1.7)', offset: .65 }, { transform: put(bx, by, .5, -14), opacity: 0, filter: 'blur(9px) brightness(2.6)' }], { duration: dur * .22, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished.catch(() => {}); g.remove(); } else await e.animate([{ transform: put(sx, sy + 8, .78, 4) }, { transform: put(sx + 10, sy + 26, .72, 9) }], { duration: dur * .12, fill: 'forwards' }).finished.catch(() => {}); }
      else await e.animate(won ? [{ transform: put(sx, sy + 8, .78, 4), filter: 'brightness(1)' }, { transform: put(bx + W * .10, H * .40, .40, -6), filter: 'brightness(1.5)', offset: .7 }, { transform: put(bx, by, .22, -14), filter: 'brightness(2.6)' }] : [{ transform: put(sx, sy + 8, .78, 4) }, { transform: put(W * .66, H * .47, .56, -5) }], { duration: dur * (won ? .19 : .12), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished.catch(() => {});
      window.HYSfx?.play(won ? 'hit' : 'miss'); const chest = H * .36, tone = card?.faction && { 당: 1, 물: 1, 저승: 1 }[card.faction] ? card.faction : '당', x = this.fxc;
      if (won) { boss.classList.remove('struck', 'pulse', 'rush'); void boss.offsetWidth; this.rig?.hit({ 당: [1, .80, .46], 물: [.50, .76, 1], 저승: [.80, .62, 1] }[tone], (critical ? 1.35 : 1) * (kind === 'guard' ? .75 : 1)); if (x && !this.reduced) { if (kind === 'guard') { boss.classList.add('pulse'); x.papers(this.bossBox.x, chest, tone, critical); } else if (kind === 'break') x.unveil(boss, tone, critical); else { boss.classList.add('struck'); x.drum(this.bossBox.x, chest, tone, critical); setTimeout(() => window.HYSfx?.play('rim', .8), 170); } this.lens?.hit(kind, this.bossBox.x, chest, tone, critical); } else boss.classList.add('pulse'); }
      else if (x && !this.reduced) { if (block) x.hold(cx, cy); this.lens?.blow(strong, block); }
      const verdict = this.query('.cb-verdict'); verdict.textContent = block ? '버티기 · 피해 ⅓' : won ? (critical ? '강수 반격 · 매듭' : '받아치기 · 매듭') : '공격 관통 · 결계 피격'; verdict.classList.toggle('critical', won && !!critical); verdict.classList.add('show');
      await wait(this.reduced ? 40 : 120); /* 맞은 순간 잠깐 멈춘다 */
      const out = won ? [{ transform: put(bx, by, .22, -14), opacity: 1, filter: 'brightness(3)' }, { transform: put(bx, by, .40, -14), opacity: 0, filter: 'brightness(4) blur(5px)' }] : [{ transform: put(W * .66, H * .47, .56, -5), opacity: 1, filter: 'brightness(.9)' }, { transform: put(W * .80, H * .86, 1.15, 24), opacity: 0, filter: 'brightness(.25)' }];
      if (roll) { e.classList.add('close'); await e.animate([{ transform: put(sx + (won ? 0 : 10), sy + (won ? 8 : 26), won ? .78 : .72, won ? 4 : 9), opacity: 1 }, { transform: put(from.x, from.y, .4, 0), opacity: .2 }], { duration: dur * .32, easing: 'cubic-bezier(.6,0,.8,.5)', fill: 'forwards' }).finished.catch(() => {}); }
      else await e.animate(out, { duration: dur * .30, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
      e.remove(); btn?.classList.remove('cb-gone');
      await wait(dur * .12); boss.classList.remove('rush'); verdict.classList.remove('show', 'critical'); delete this.root.dataset.cardAction;
    }
    point(el) { const r = el.getBoundingClientRect(), b = this.board.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; }
    atlas([url, frames, fw, fh], x, y, scale, ms, layer = '.cb-fx') {
      const e = document.createElement('div'), w = fw * scale, h = fh * scale;
      e.className = 'cb-atlas';
      Object.assign(e.style, { width: `${w}px`, height: `${h}px`, left: `${x - w / 2}px`, top: `${y - h / 2}px`, backgroundImage: `url("${url}")`, backgroundSize: `${w * frames}px ${h}px` });
      this.query(layer).append(e);
      e.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: `-${w * frames}px 0` }], { duration: ms, easing: `steps(${frames})` }).finished.then(() => e.remove(), () => e.remove());
    }
    flyCard(html, cls, from, to, ms, spin) {
      const e = document.createElement('div'); e.className = `cb-fly ${cls}`; e.innerHTML = html;
      e.style.left = `${from.x}px`; e.style.top = `${from.y}px`; this.query('.cb-clash').append(e);
      const a = e.animate([{ transform: 'translate(-50%,-50%) scale(.55)', opacity: .15 }, { transform: `translate(calc(-50% + ${(to.x - from.x) * .3}px), calc(-50% + ${(to.y - from.y) * .3 - 40}px)) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px)) scale(.92) rotate(${spin}deg)`, opacity: 1 }], { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
      return { e, done: a.finished };
    }
    updateMotion() {
      if (this.reduced) this.rig?.stop(); else if (this.running && this.tall && this.rig && !this.rig.on && this.region) this.rig.start(this.region, `${N}boss-${this.region}`);
      if (this.lens) { if (this.reduced || !this.tall || !this.running) this.lens.stop(); else if (!this.lens.on) this.lens.start(this.region); }
      this.game.classList.toggle('cb-reduced', this.reduced);
      if (this.shadow) this.shadow.reduced = this.reduced;
      const b = this.controls.querySelector('.cb-motion');
      b.setAttribute('aria-pressed', String(this.reduced));
      b.textContent = this.reduced ? '전체 연출' : '연출 간소화';
    }
    picture(node, url, alt) {
      node.hidden = !url;
      node.alt = alt || '';
      node.onerror = () => { this.failed.push(url); node.hidden = true; };
      if (url) node.src = url;
    }
    async start({ region, companion, heat, motion, firstEncounter, companionFigure }) {
      this.figure = companionFigure || null; this.companionCast = this.figure;
      this.stop();
      this.region = region;
      this.companion = companion;
      this.manifested = false;
      this.failed = [];
      this.routes.clear();
      this.running = true;
      this.game.classList.add('card-battle-v85');
      this.game.classList.toggle('cb-first-encounter', !!firstEncounter);
      if (motion === false) this.reduced = true;
      this.updateMotion();
      this.query('.cb-landscape').style.backgroundImage = `url("${art}${backgrounds[region] || backgrounds.yeoja}")`;
      // 세로 화면은 첫 대면도 같은 구도를 쓴다. 보스는 실루엣으로만 보인다.
      this.layered = !firstEncounter || innerHeight > innerWidth;
      this.game.classList.toggle('cb-layered', this.layered);
      // 세로 화면: 아인은 아래 가운데, 보스는 화면을 가득 채운다. 그림자극 무대는 가로 화면에서만 쓴다.
      const tall = innerHeight > innerWidth, useShadow = this.layered && !!this.shadow && !tall;
      this.game.classList.toggle('cb-shadow', useShadow);
      this.game.classList.toggle('cb-tall', tall); this.tall = tall; if (tall) this.query('.cb-side').querySelectorAll('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); im.decode?.().catch(() => {}); }); this.fresh = true; this.riteStep = -1; if (tall) this.query('.cb-scene').style.backgroundImage = `url("${N}bg-${region}.webp")`; if (tall && !this.reduced) this.lens?.start(region);
      if (useShadow) {
        await this.shadow.start({ region, bossName: document.querySelector('#battleBossName')?.textContent || '보스', companionId: companion?.id, reduced: this.reduced });
        this.failed.push(...this.shadow.failed);
      } else if (this.layered) {
        const cfg = STAGE[region] || STAGE.nokdong;
        for (const band of tall ? [] : ['far', 'mid', 'near']) { const img = this.query(`.cb-l.${band} img`); this.picture(img, `${L}${region}-${band}.webp`, ''); img.style.filter = cfg.grade; }
        this.picture(this.query('.cb-bossfig img'), tall ? `${N}boss-${region}.webp` : `${L}boss-${region}.webp`, document.querySelector('#battleBossName')?.textContent || '보스');
        const atk = this.query('.cb-bossfig .atk'); if (tall) this.picture(atk, `${N}boss-${region}_atk.webp`, ''); else { atk.hidden = true; atk.removeAttribute('src'); }
        this.pose('idle');
        this.query('.cb-ain img').onerror = () => this.failed.push('ain');
        const comp = this.query('.cb-companion'); comp.classList.remove('on', 'mirror', 'cb-spirit'); comp.querySelector('img').removeAttribute('src');
        if (this.figure) { this.picture(comp.querySelector('img'), this.figure, companion?.name || '동행자'); comp.classList.add('on', 'cb-spirit'); }
        requestAnimationFrame(() => this.layout());
        if (tall && !this.reduced && this.rig) { this.layout(); const ok = await this.rig.start(region, `${N}boss-${region}`); if (ok) { this.rig.shade = firstEncounter ? .8 : 0; if (this.running) await this.entrance(region, firstEncounter); } }
      }
      this.picture(this.query('.cb-boss>img'), firstEncounter ? `${art}${backgrounds[region] || backgrounds.yeoja}` : `${art}journey_v42/${region}_boss.jpg`, firstEncounter ? '아직 모습을 드러내지 않은 지역의 기척' : document.querySelector('#battleBossName').textContent);
      this.sync({ heat, knots: 7 });
      return true;
    }
    /* 첫 장면: 어둠 속 얼굴에서 물러나며 온몸이 드러나고, 이름이 뜬 뒤 손패가 올라온다 */
    async entrance(region, first) {
      const c = document.createElement('div'); c.className = 'cb-cine'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = `<p><small>${{ yeoja: '여자만', nokdong: '녹동항', palyoung: '팔영산', geogeum: '거금도', naro: '나로도' }[region] || ''}</small><b>${first ? '이름 없는 기척' : document.querySelector('#battleBossName')?.textContent || ''}</b></p>`;
      this.board.append(c); this.game.classList.add('cb-entering'); this.lens?.push(.8); setTimeout(() => this.running && (this.lens?.surge(3), window.HYSfx?.play('bell', .7)), 1150);
      await this.rig.enter(); this.game.classList.remove('cb-entering'); c.classList.add('off'); setTimeout(() => c.remove(), 600);
    }
    sync({ heat, knots, won, lost, busy, move, strong, turn }) {
      if (this.rig?.on) { if (won) { if (!this.parted) { this.parted = true; this.rig.part(); } } else { this.parted = false; if (!busy && turn && turn !== this.aimed) { this.aimed = turn; this.rig.aim(move, strong); } } }
      if (Number.isFinite(knots)) {
        this.query('.cb-knots').textContent = `${knots} / 7`;
        this.query('.cb-progress i').style.width = `${knots / 7 * 100}%`;
        if (this.fresh) this.aimed = 0; else if (7 - knots > (this.rig?.eased || 0)) this.rig?.ease(7 - knots); this.rite(7 - knots, this.fresh); this.fresh = false;
      }
      this.heat = heat; requestAnimationFrame(() => this.dress());
      if (this.layered && this.shadow?.running) this.shadow.sync(window.hyPan?.state?.());
      this.game.classList.toggle('cb-finished', !!(won || lost));
      this.controls.querySelector('.cb-exit').disabled = !!busy;
    }
    async animate(kind, ms, impact) {
      this.cancelAnimation();
      const id = this.sequence = (this.sequence || 0) + 1;
      const duration = this.reduced ? 180 : ms;
      this.root.dataset.cardAction = kind;
      this.board.style.setProperty('--cb-duration', `${duration}ms`);
      this.game.classList.add('cb-animating');
      this.query(kind === 'manifest' ? '.cb-cutin' : '.cb-resolve').setAttribute('aria-hidden', 'false');
      await new Promise(resolve => {
        this.pending = resolve;
        this.impactTimer = setTimeout(() => {
          if (id !== this.sequence || !this.running) return;
          impact?.();
        }, duration * .48);
        this.timer = setTimeout(() => this.cancelAnimation(), duration);
      });
    }
    cancelAnimation() {
      clearTimeout(this.timer);
      clearTimeout(this.impactTimer);
      this.sequence = (this.sequence || 0) + 1;
      delete this.root.dataset.cardAction;
      this.query('.cb-boss').classList.remove('cb-hit');
      this.query('.cb-verdict').classList.remove('show', 'critical');
      this.query('.cb-cutin').setAttribute('aria-hidden', 'true');
      this.query('.cb-resolve').setAttribute('aria-hidden', 'true');
      this.game.classList.remove('cb-animating');
      const resolve = this.pending;
      this.pending = null;
      resolve?.();
    }
    async play(args) {
      if (!this.running) return;
      this.routes.add(args.route);
      if (this.layered && this.shadow?.running) return this.playShadow(args);
      if (this.layered && this.tall) return this.playTall(args);
      if (this.layered) return this.playLayered(args);
      return this.playCards(args);
    }
    /* v90 그림자극: 카드가 막으로 날아가 부딪친다. 판정 문구와 상태 표시는 카드 화면과 같은 자리를 쓴다(검수·접근성). */
    async playShadow({ card, won, critical, intent, challenge, strong, block, ms, kind, companionCard }) {
      const dur = this.reduced ? 300 : (ms || 1300);
      this.root.dataset.cardAction = won ? 'win' : 'lose';
      this.challenge.querySelector('small').textContent = strong ? '보스가 낸 카드 · 강수' : '보스가 낸 카드';
      this.challenge.querySelector('b').textContent = intent || '';
      this.challenge.querySelector('p').textContent = challenge || '';
      const btn = card && document.querySelector(`#skillGrid [data-card="${card.id}"]`);
      const b = this.board.getBoundingClientRect(), r = btn?.getBoundingClientRect();
      const from = r ? { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top } : null;
      const verdict = this.query('.cb-verdict');
      const shown = setTimeout(() => {
        verdict.textContent = block ? '버티기 · 피해 ⅓' : won ? (critical ? '강수 반격 · 매듭' : '받아치기 · 매듭') : '공격 관통 · 결계 피격';
        verdict.classList.toggle('critical', won && !!critical); verdict.classList.add('show');
      }, dur * .4);
      await this.shadow.clash({ won, kind, block, companionCard, cardImg: block ? null : (card?.img || null), from, ms: dur });
      clearTimeout(shown); verdict.classList.remove('show', 'critical');
      delete this.root.dataset.cardAction;
    }
    async playLayered({ card, skill, won, critical, intent, challenge, strong, block, ms, kind, companionCard }) {
      const dur = this.reduced ? 260 : (ms || 1300);
      /* 카드 화면과 같은 상태 표시를 남긴다 (검수·접근성: 보스가 낸 수의 이름과 종류) */
      this.root.dataset.cardAction = won ? 'win' : 'lose';
      this.challenge.querySelector('small').textContent = strong ? '보스가 낸 카드 · 강수' : '보스가 낸 카드';
      this.challenge.querySelector('b').textContent = intent || '';
      this.challenge.querySelector('p').textContent = challenge || '';
      const W = this.board.clientWidth, H = this.board.clientHeight;
      const meet = H > W ? { x: W * .5, y: H * .38 } : { x: W * .39, y: H * .42 }, boss = this.bossBox || { x: this.bossBox.x, y: H * .32 }, ain = this.point(this.query('.cb-ain img'));
      const btn = card && document.querySelector(`#skillGrid [data-card="${card.id}"]`);
      const from = btn ? this.point(btn) : { x: ain.x, y: ain.y - H * .1 };
      this.pose(block ? 'block' : companionCard ? 'any' : ({ strike: 'strike', guard: 'guard', break: 'break' }[kind] || 'strike'));
      const comp = this.query('.cb-companion'), compImg = comp.querySelector('img'), compIdle = compImg.getAttribute('src');
      if (companionCard && this.companionCast) { compImg.src = this.companionCast; comp.classList.remove('cb-cast'); void comp.offsetWidth; comp.classList.add('cb-cast'); }
      const mine = this.flyCard(block ? '<b>버티기</b>' : `<img src="${card?.img || ''}" alt=""><b>${skill || ''}</b>`, block ? 'block' : 'mine', from, { x: meet.x - W * .035, y: meet.y }, dur * .45, -8);
      const theirs = this.flyCard(`<small>${strong ? '강수' : (challenge || '')}</small><b>${intent || ''}</b>`, 'theirs', boss, { x: meet.x + W * .035, y: meet.y }, dur * .45, 8);
      await Promise.all([mine.done, theirs.done]);
      if (!this.running) return;
      /* 접촉 — 모든 연출을 이 한 순간에 쓴다 */
      this.atlas(FX.burst, meet.x, meet.y, (H / 900) * (1.4 + (dur > 1100 ? .5 : 0)), this.reduced ? 200 : 820);
      this.board.classList.remove('cb-shake'); void this.board.offsetWidth; this.board.classList.add('cb-shake');
      const verdict = this.query('.cb-verdict');
      verdict.textContent = block ? '버티기 · 피해 ⅓' : won ? (critical ? '강수 반격 · 매듭' : '받아치기 · 매듭') : '공격 관통 · 결계 피격';
      verdict.classList.toggle('critical', won && !!critical); verdict.classList.add('show');
      const loser = won ? theirs.e : mine.e, winner = won ? mine.e : theirs.e;
      const lp = this.point(loser);
      this.atlas(FX.brk, lp.x, lp.y, H / 900 * 1.2, this.reduced ? 160 : 560); loser.remove();
      const target = won ? boss : ain, wp = this.point(winner);
      await winner.animate([{ transform: 'translate(-50%,-50%) scale(.92)', left: `${wp.x}px`, top: `${wp.y}px` }, { transform: 'translate(-50%,-50%) scale(.45)', left: `${target.x}px`, top: `${target.y}px`, opacity: .2 }], { duration: dur * .22, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      winner.remove();
      if (won) {
        const f = this.query('.cb-bossfig'); f.classList.remove('cb-flicker'); void f.offsetWidth; f.classList.add('cb-flicker');
        this.atlas(FX.burst, boss.x, boss.y, H / 900, this.reduced ? 160 : 600);
      } else {
        this.pose('hit'); const a = this.query('.cb-ain'); a.classList.remove('cb-recoil'); void a.offsetWidth; a.classList.add('cb-recoil');
      }
      window.HYSfx?.play(won ? 'hit' : 'miss');
      await new Promise(r => setTimeout(r, dur * .33));
      verdict.classList.remove('show', 'critical');
      if (companionCard && compIdle) compImg.src = compIdle;
      delete this.root.dataset.cardAction;
      if (this.running) this.pose('idle');
    }
    async playCards({ card, skill, route, won, critical, intent, response, firstEncounter, challenge, strong, block, ms }) {
      this.picture(this.query('.cb-resolve>img'), card?.img, card?.name || '아인');
      this.query('.cb-resolve small').textContent = card?.name || '아인 · 현장 대응';
      this.query('.cb-resolve b').textContent = skill || '기록의 수';
      this.challenge.querySelector('small').textContent = firstEncounter ? '단서 제시' : strong ? '보스가 낸 카드 · 강수' : '보스가 낸 카드';
      this.challenge.querySelector('b').textContent = firstEncounter ? '얼굴 없는 기척' : intent;
      this.challenge.querySelector('p').textContent = challenge != null ? challenge : ({strike:'기록으로 흔적에 맞서기',guard:'수호로 경계 지키기',break:'파훼로 흐름 끊기'}[response] || '기척에 대응하기');
      await this.animate(won ? 'win' : 'lose', ms || 1300, () => {
        this.query('.cb-boss').classList.toggle('cb-hit', won);
        const verdict = this.query('.cb-verdict');
        verdict.textContent = firstEncounter ? (won ? '단서 해석 · 매듭 −1' : '단서 미해석 · 다시 관찰') : block ? '버티기 · 피해 ⅓' : won ? (critical ? '강수 반격 · 매듭' : '받아치기 · 매듭') : '공격 관통 · 결계 피격';
        verdict.classList.toggle('critical', won && !!critical);
        verdict.classList.add('show');
      });
    }
    async manifest(card, label) {
      if (!this.running) return;
      this.manifested = true;
      this.picture(this.query('.cb-cutin>img'), card?.finalImg || card?.img, card?.name);
      this.query('.cb-cutin h2').textContent = card?.name || '현현 동행';
      this.query('.cb-cutin p').textContent = label || '일곱 별 현현';
      await this.animate('manifest', 1900);
      if (this.layered && this.shadow?.running) { this.shadow.descend(card?.id); return; }
      if (this.layered && this.running) {
        const id = String(card?.id || '').toUpperCase(), c = this.query('.cb-companion'), img = c.querySelector('img');
        const src = this.figure || card?.figure3d || (id === 'C075' ? `${L}dang-0.webp` : COMPANION_CUTS.has(id) ? `${L}companions/${id}.webp` : null);
        if (src) {
          this.picture(img, src, card?.name || '동행자'); c.classList.toggle('mirror', false); c.classList.toggle('cb-spirit', !!(this.figure || card?.figure3d)); c.classList.add('on');
          const p = this.point(c); this.atlas(FX.rise, p.x, p.y, this.board.clientHeight / 900 * 2.2, this.reduced ? 200 : 1300);
        }
        this.companionCast = this.figure || card?.figure3d || (id === 'C075' ? `${L}dang-2.webp` : src);
      }
    }
    stop() {
      this.jang?.free(); this.cued = null;
      this.running = false;
      this.cancelAnimation();
      this.shadow?.stop();
      this.game.classList.remove('card-battle-v85', 'cb-finished', 'cb-first-encounter', 'cb-layered', 'cb-shadow', 'cb-tall');
      clearTimeout(this.cutTimer); this.fxc?.clear(); this.lens?.stop(); this.rig?.stop(); this.parted = false; this.game.classList.remove('cb-entering'); this.board.querySelectorAll('.cb-cine').forEach(e => e.remove()); this.query('.cb-clash').innerHTML = ''; this.query('.cb-fx').querySelectorAll('.cb-atlas').forEach(e => e.remove());
    }
    diagnostics() {
      const sh = this.layered && this.shadow?.running ? this.shadow.diagnostics() : null;
      return { version: '103.0.0', running: this.running, region: this.region, failed: [...this.failed],
        manifested: this.manifested, routes: [...this.routes], reduced: this.reduced, presentation: sh ? 'shadow' : this.layered ? 'layered' : 'cards',
        companionOnField: sh ? this.shadow.rv('comp') > .5 : !!this.query('.cb-companion.on'), shadow: sh ? { ...sh, companionShadow: this.shadow.companionShadow } : null };
    }
  }
  window.HYBattleDirector = CardBattle;
})();
