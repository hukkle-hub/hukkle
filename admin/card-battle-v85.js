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
  /* 씻김 다섯 동작. pose 는 battle-v89/ain-N 그림, svg 는 손에 든 무구. 새 그림이 오면 여기만 바꾼다. */
  const V = (box, body) => `<svg viewBox="${box}">${body}</svg>`;
  const RITE = [
    { id: 'call', name: '부르기', pose: 1, svg: V('0 0 120 150', '<defs><radialGradient id="cbBell" cx=".34" cy=".28"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".4" stop-color="#c08a33"/><stop offset="1" stop-color="#3f240a"/></radialGradient></defs><g class="bells"><path d="M60 0v28" stroke="#7a5320" stroke-width="7" stroke-linecap="round"/><path d="M52 28c-16 26-22 52-30 74M68 28c16 26 22 52 30 74M60 28v78" stroke="#8f2a20" stroke-width="4" fill="none"/><path d="M48 26c-20 34-26 70-24 122M72 26c20 34 26 70 24 122M56 28c-6 40-6 80 2 116" stroke="#2d5674" stroke-width="3" fill="none"/><g fill="url(#cbBell)" stroke="#2c1906" stroke-width="1.5"><circle cx="24" cy="100" r="14"/><circle cx="96" cy="100" r="14"/><circle cx="60" cy="110" r="16"/><circle cx="41" cy="74" r="12"/><circle cx="79" cy="74" r="12"/></g><path d="M14 103h20M86 103h20M49 114h22" stroke="#2c1906" stroke-width="2.5"/></g>') },
    { id: 'raise', name: '넋 올리기', pose: 5, svg: V('0 0 104 150', '<defs><linearGradient id="cbPap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4ead0"/><stop offset=".55" stop-color="#d8c9a4"/><stop offset="1" stop-color="#a8966f"/></linearGradient></defs><g class="paper"><path fill="url(#cbPap)" stroke="#75664a" stroke-width="1.4" d="M52 4c12 0 19 8 19 19 0 7-4 13-9 16l3 7 31 5-4 14-26-3 3 24 15 56-14 3-14-44h-8l-14 44-14-3 15-56 3-24-26 3-4-14 31-5 3-7c-5-3-9-9-9-16 0-11 7-19 19-19z"/><path d="M52 6v84M36 98l-8 36M68 98l8 36M12 58l28-4M92 58l-28-4" stroke="#7d6d4e" stroke-width="1.3" opacity=".65" fill="none"/><path d="M42 62l10 7 10-7M42 72l10 7 10-7M42 82l10 7 10-7" stroke="#5a4a30" stroke-width="2" fill="none"/></g>') },
    { id: 'knots', name: '고풀이', pose: 3, svg: V('0 0 400 190', '<defs><linearGradient id="cbCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e8d2"/><stop offset=".5" stop-color="#cbbd9b"/><stop offset="1" stop-color="#7f7257"/></linearGradient><radialGradient id="cbKn" cx=".38" cy=".28"><stop offset="0" stop-color="#f7efdb"/><stop offset=".6" stop-color="#bdae8a"/><stop offset="1" stop-color="#5f543d"/></radialGradient></defs><g class="cloth"><path d="M2 20c-10 40 2 80-10 126l22 6c8-46-2-84 8-128zM382 8c12 48-4 92 6 150l20-6c-8-56 2-94-6-144z" fill="url(#cbCl)" stroke="#4e452f" stroke-width="1.2"/><path d="M2 14C80 104 310 106 396 2l6 20C316 138 78 138 0 36z" fill="url(#cbCl)" stroke="#4e452f" stroke-width="1.2"/><path d="M6 24C86 116 306 118 398 12M12 32C92 126 300 128 392 24" stroke="#6b5f45" stroke-width="1.1" fill="none" opacity=".6"/><g fill="url(#cbKn)" stroke="#4e452f" stroke-width="1.6"><path d="M50 62q20-14 34 2 6 20-12 24-26-4-22-26zM116 90q20-14 36 0 5 20-14 25-26-3-22-25zM186 97q20-13 36 0 5 20-14 25-26-3-22-25zM258 88q20-14 36-1 5 20-14 25-26-3-22-24zM326 58q18-15 34-2 6 20-12 25-24-2-22-23z"/></g><path d="M56 70q12 6 22-2M122 98q14 7 24-1M192 105q14 7 24-1M264 96q14 7 24-1M332 66q12 6 22-2" stroke="#4e452f" stroke-width="1.8" fill="none"/></g>') },
    { id: 'wash', name: '씻기기', pose: 2, svg: V('0 0 190 230', '<g class="herb"><path d="M26 66L96 20" stroke="#4d3818" stroke-width="7" stroke-linecap="round"/><g fill="#4b6b3c" stroke="#1d2f18" stroke-width="1.6"><path d="M84 30c2-26 28-36 50-30-4 22-26 34-50 30z"/><path d="M90 26c24-8 48 6 54 28-24 6-46-6-54-28z" fill="#3b5730"/><path d="M80 30c-8-20 0-34 16-38 6 18 0 32-16 38z" fill="#5e8149"/><path d="M86 34c16 8 22 28 14 46-20-8-24-28-14-46z"/></g><path d="M88 28l40-22M94 28l44 22M84 26l10-28M90 38l8 34" stroke="#9db588" stroke-width="1.2" opacity=".7"/></g><g class="drops" fill="#a9d8ee" opacity=".9"><path d="M120 66q7 13 0 19-7-6 0-19zM146 82q7 13 0 19-7-6 0-19zM106 98q6 11 0 16-6-5 0-16zM136 122q7 13 0 19-7-6 0-19zM166 114q6 11 0 16-6-5 0-16z"/></g>') },
    { id: 'road', name: '길 닦기', pose: 2, svg: V('0 0 330 230', '<defs><linearGradient id="cbRoad" x1="0" x2="1"><stop offset="0" stop-color="#eee3c8"/><stop offset=".25" stop-color="#b9aa86"/><stop offset=".5" stop-color="#efe5cb"/><stop offset="1" stop-color="#f5e6bd" stop-opacity=".15"/></linearGradient></defs><g class="cloth"><path d="M4 34C60 0 70 114 150 122S250 78 326 144l0 48C250 128 190 174 128 170S52 66 14 82z" fill="url(#cbRoad)"/><path d="M8 48C60 22 74 128 150 138S250 94 326 160M12 66C58 46 70 146 140 156S250 112 326 176" stroke="#75683f" stroke-width="1.3" fill="none" opacity=".5"/><ellipse cx="9" cy="58" rx="14" ry="25" fill="#cfc2a0" stroke="#5c5137" stroke-width="1.6"/><path d="M9 40c8 6 8 30 0 36-7-6-7-26 0-30 4 6 4 18 0 22" fill="none" stroke="#5c5137" stroke-width="1.6"/></g>') }
  ];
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
      this.stage.innerHTML = '<div class="cb-l far"><img alt=""></div><div class="cb-fog back"></div><div class="cb-l mid"><img alt=""></div><div class="cb-bossfig"><img alt=""></div><div class="cb-clash"></div><div class="cb-l near"><img alt=""></div><div class="cb-fog front"></div><div class="cb-ain"><img alt="아인"><div class="cb-prop" aria-hidden="true"></div></div><div class="cb-front"><img alt=""></div><div class="cb-motion-name"></div><div class="cb-companion"><img alt=""></div><div class="cb-fx"></div>';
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
      this.controls.innerHTML = '<button type="button" class="cb-motion" aria-pressed="false">연출 간소화</button><button type="button" class="cb-exit">메인으로</button>';
      root.append(this.controls);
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
        const big = this.query('.cb-bossfig'); big.style.height = `${H * .82}px`; big.style.top = `${H * .145}px`;
        this.bossBox = { x: W * .5, y: H * .29 };
        return;
      }
      const imgW = W * 1.06, imgH = imgW * 1080 / 1920, top = (H - imgH) * .55;
      const place = (sel, y0) => { const e = this.query(sel); e.style.top = `${top + y0 * imgH}px`; e.style.width = `${imgW}px`; e.style.left = `${-(imgW - W) / 2}px`; };
      place('.cb-l.far', 0); place('.cb-l.mid', .30); place('.cb-l.near', .58);
      const cfg = STAGE[this.region] || STAGE.nokdong, feet = top + cfg.feet * imgH, bh = Math.min(H * .58, feet * .92);
      const boss = this.query('.cb-bossfig'); boss.style.height = `${bh}px`; boss.style.top = `${feet - bh}px`;
      this.bossBox = { x: W * .56, y: feet - bh * .62 };
    }
    /* 아인은 카드를 던지지 않는다. 카드가 겨루는 동안 곁에서 씻김을 한다. 풀린 매듭 수에 따라 동작이 넘어간다. */
    pose(name) {
      const m = RITE[this.riteStep || 0], busy = name === 'block' || name === 'hit', a = this.query('.cb-ain'), n = busy ? POSE[name] : m.pose;
      this.query('.cb-ain img').src = `${L}ain-${n}.webp`; a.dataset.rite = busy ? '' : m.id; a.dataset.pose = n;
      const p = this.query('.cb-prop'); if (p.dataset.id !== m.id) { p.dataset.id = m.id; p.innerHTML = m.svg; this.query('.cb-motion-name').textContent = m.name; }
    }
    /* 매듭이 풀릴 때마다 다음 동작으로: 부르기 → 넋 올리기 → 고풀이(셋) → 씻기기 → 길 닦기 */
    rite(released) { const k = [0, 1, 2, 2, 2, 3, 4, 4][Math.max(0, Math.min(7, released))]; if (k === this.riteStep) return; this.riteStep = k; if (this.layered && !this.shadow?.running) this.pose('idle'); }
    /* 보스와 마주 선 카드 */
    front(card) { const f = this.query('.cb-front'); if (!card?.img) return f.classList.remove('on'); f.querySelector('img').src = card.img; f.classList.add('on'); }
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
      this.game.classList.toggle('cb-tall', tall);
      if (useShadow) {
        await this.shadow.start({ region, bossName: document.querySelector('#battleBossName')?.textContent || '보스', companionId: companion?.id, reduced: this.reduced });
        this.failed.push(...this.shadow.failed);
      } else if (this.layered) {
        const cfg = STAGE[region] || STAGE.nokdong;
        for (const band of ['far', 'mid', 'near']) { const img = this.query(`.cb-l.${band} img`); this.picture(img, `${L}${region}-${band}.webp`, ''); img.style.filter = cfg.grade; }
        this.picture(this.query('.cb-bossfig img'), `${L}boss-${region}.webp`, document.querySelector('#battleBossName')?.textContent || '보스');
        this.riteStep = 0; this.front(null); this.pose('idle');
        this.query('.cb-ain img').onerror = () => this.failed.push('ain');
        const comp = this.query('.cb-companion'); comp.classList.remove('on', 'mirror', 'cb-spirit'); comp.querySelector('img').removeAttribute('src');
        if (this.figure) { this.picture(comp.querySelector('img'), this.figure, companion?.name || '동행자'); comp.classList.add('on', 'cb-spirit'); }
        requestAnimationFrame(() => this.layout());
      }
      this.picture(this.query('.cb-boss>img'), firstEncounter ? `${art}${backgrounds[region] || backgrounds.yeoja}` : `${art}journey_v42/${region}_boss.jpg`, firstEncounter ? '아직 모습을 드러내지 않은 지역의 기척' : document.querySelector('#battleBossName').textContent);
      this.sync({ heat, knots: 7 });
      return true;
    }
    sync({ heat, knots, won, lost, busy }) {
      if (Number.isFinite(knots)) {
        this.query('.cb-knots').textContent = `${knots} / 7`;
        this.query('.cb-progress i').style.width = `${knots / 7 * 100}%`;
        this.rite(7 - knots);
      }
      this.heat = heat;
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
      const meet = H > W ? { x: W * .5, y: H * .38 } : { x: W * .39, y: H * .42 }, boss = this.bossBox || { x: W * .56, y: H * .32 }, ain = this.point(this.query('.cb-ain img'));
      const btn = card && document.querySelector(`#skillGrid [data-card="${card.id}"]`);
      const from = btn ? this.point(btn) : { x: ain.x, y: ain.y - H * .1 };
      if (block) this.pose('block'); this.front(null);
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
      if (this.running) { this.pose('idle'); if (!block) this.front(card); }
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
      this.running = false;
      this.cancelAnimation();
      this.shadow?.stop();
      this.game.classList.remove('card-battle-v85', 'cb-finished', 'cb-first-encounter', 'cb-layered', 'cb-shadow', 'cb-tall');
      this.query('.cb-clash').innerHTML = ''; this.query('.cb-fx').innerHTML = '';
    }
    diagnostics() {
      const sh = this.layered && this.shadow?.running ? this.shadow.diagnostics() : null;
      return { version: '96.0.0', running: this.running, region: this.region, failed: [...this.failed],
        manifested: this.manifested, routes: [...this.routes], reduced: this.reduced, presentation: sh ? 'shadow' : this.layered ? 'layered' : 'cards',
        companionOnField: sh ? this.shadow.rv('comp') > .5 : !!this.query('.cb-companion.on'), shadow: sh ? { ...sh, companionShadow: this.shadow.companionShadow } : null };
    }
  }
  window.HYBattleDirector = CardBattle;
})();
