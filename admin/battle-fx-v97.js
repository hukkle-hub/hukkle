/* v97 타격 연출. 칼이 아니라 굿에서 가져온다.
   맞서기 = 북 울림(붓으로 그은 원이 퍼진다) · 지키기 = 지전(오린 종이가 돌아 오르며 감싼다) · 끊기 = 허상 벗기기(물에 비친 모습처럼 일렁이다 흩어진다)
   매듭이 풀리면 = 넋빛이 실처럼 풀려 오른다 · 밀리면 = 먹이 번진다. 그림은 assets/battle-v97 의 ring, jijeon, ink, thread, knot. */
(() => {
  'use strict';
  const HERE = document.currentScript?.src || location.href, src = n => new URL(`../assets/battle-v97/${n}.webp`, HERE).href;
  const TINT = { 당: [255, 220, 164], 물: [138, 208, 255], 저승: [208, 176, 255], 먹: [14, 9, 12], 피: [176, 44, 28], 흰: [255, 246, 226] };
  const img = {}, tinted = {}, ease = t => 1 - Math.pow(1 - t, 3), clamp = v => Math.max(0, Math.min(1, v)), rnd = (a, b) => a + Math.random() * (b - a);
  for (const n of ['ring', 'jijeon', 'ink', 'thread']) { img[n] = new Image(); img[n].src = src(n); }
  const tone = (n, t) => { const k = n + t, i = img[n]; if (tinted[k]) return tinted[k]; if (!i.complete || !i.naturalWidth) return null; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${TINT[t]})`; x.fillRect(0, 0, c.width, c.height); return tinted[k] = c; };
  class Fx {
    constructor(host) { this.cv = document.createElement('canvas'); this.cv.className = 'cb-fxcanvas'; this.cv.setAttribute('aria-hidden', 'true'); host.append(this.cv); this.c = this.cv.getContext('2d'); this.list = []; this.raf = 0; }
    size() { const r = this.cv.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.d = d; this.W = r.width; this.H = r.height; }
    add(ms, draw, end) { this.size(); this.list.push({ t0: performance.now(), ms, draw, end }); if (!this.raf) { this.raf = requestAnimationFrame(t => this.tick(t)); } }
    tick(now) { const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.W, this.H); this.list = this.list.filter(f => { const t = (now - f.t0) / f.ms; if (t >= 1) { f.end?.(); return false; } if (t >= 0) { c.save(); try { f.draw(c, t); } catch (e) { this.error = String(e); } c.restore(); } return true; }); if (this.list.length) this.raf = requestAnimationFrame(t => this.tick(t)); else { this.raf = 0; c.clearRect(0, 0, this.W, this.H); } }
    clear() { this.list.forEach(f => f.end?.()); this.list = []; }
    dust(x, y, n, t, up = 0) { const P = Array.from({ length: n }, () => ({ a: rnd(0, 6.28), d: rnd(40, 230), s: rnd(.8, 2.6), k: rnd(.6, 1) })); this.add(1300, (c, p) => { c.globalCompositeOperation = 'lighter'; for (const q of P) { const r = q.d * ease(clamp(p / q.k)), a = 1 - clamp(p / q.k); c.globalAlpha = a; c.fillStyle = `rgb(${TINT[t]})`; c.beginPath(); c.arc(x + Math.cos(q.a) * r, y + Math.sin(q.a) * r * .8 - up * p + 26 * p * p, q.s, 0, 7); c.fill(); } }); }
    glow(x, y, r, t, ms, a = .8) { this.size(); if (!(r > 0)) return; this.add(ms, (c, p) => { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r), k = a * Math.pow(1 - p, 1.6), v = TINT[t]; for (const [s, m] of [[0, 1], [.25, .55], [.55, .16], [1, 0]]) g.addColorStop(s, `rgba(${v},${k * m})`); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); }); }
    /* 북 울림: 덩— 덕. 가운데서 붓 원이 퍼지고 발밑 물안개에도 파문이 인다 */
    drum(x, y, t, big) {
      this.size();
      const W = this.W, hit = (at, size, ms, w) => setTimeout(() => { const s = tone('ring', t), a0 = rnd(0, 6.28); this.glow(x, y, W * .75 * w, t, 380, .75 * w); this.dust(x, y, Math.round(22 * w), t);
        this.add(ms, (c, p) => { if (!s) return; const r = size * (.16 + .84 * ease(p)); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(a0 + p * .35); c.globalAlpha = w * Math.pow(1 - p, 1.15); c.drawImage(s, -r / 2, -r / 2, r, r); const q = r * .72; c.globalAlpha *= .45; c.drawImage(s, -q / 2, -q / 2, q, q); });
        this.add(ms * 1.25, (c, p) => { if (!s) return; const r = size * 1.25 * ease(p); c.globalCompositeOperation = 'lighter'; c.translate(x, this.H * .66); c.scale(1, .2); c.rotate(a0); c.globalAlpha = .42 * w * (1 - p); c.drawImage(s, -r / 2, -r / 2, r, r); }); }, at);
      hit(0, W * 1.55, 820, 1); hit(170, W * .95, 640, .62); if (big) hit(330, W * 2.1, 980, 1);
    }
    /* 지전: 오린 종이가 아래에서 돌아 오르며 감싸고, 가슴께에서 빛이 되어 사라진다 */
    papers(x, y, t, big) {
      this.size();
      const W = this.W, H = this.H, P = Array.from({ length: big ? 34 : 24 }, (_, i) => ({ a: i * 2.4 + rnd(-.3, .3), y0: rnd(.70, .92), v: rnd(.50, .74), r: rnd(.30, .52), s: rnd(.17, .33), k: i % 3, w: rnd(5, 9), d: rnd(0, .20) }));
      this.glow(x, y, W * .8, t, 900, .5);
      const draw = front => (c, p) => { const s = img.jijeon; if (!s.naturalWidth) return; const cw = s.naturalWidth / 3, ch = s.naturalHeight; for (const q of P) { const u = clamp((p - q.d) / (1 - q.d)); if (!u) continue; const an = q.a + u * 5.2, z = Math.sin(an); if ((z > 0) !== front) continue; const e = ease(u), shut = clamp((u - .62) / .38), R = W * q.r * (1 - .92 * shut * shut), px = x + Math.cos(an) * R, py = H * (q.y0 - q.v * e) * (1 - shut) + y * shut, k = q.s * (.72 + .34 * z) * (1 - .55 * shut), flip = Math.cos(u * q.w + q.a); c.save(); c.translate(px, py); c.rotate(Math.sin(u * q.w) * .5 + Math.cos(an) * .35); c.scale(k * (Math.abs(flip) * .85 + .15), k); c.globalAlpha = Math.min(1, u * 7) * (1 - shut * shut) * (front ? 1 : .55); c.drawImage(s, q.k * cw, 0, cw, ch, -cw / 2, -ch / 2, cw, ch); if (flip < 0) { c.globalAlpha *= .35; c.fillStyle = '#1a2136'; c.globalCompositeOperation = 'source-atop'; } c.restore(); } };
      this.add(1250, draw(false)); this.add(1250, draw(true)); setTimeout(() => { this.glow(x, y, W * .6, t, 520, .9); this.dust(x, y, 26, t, 60); }, 900);
    }
    /* 허상 벗기기: 보스 모습이 물그림자처럼 일렁이고, 겹쳐 있던 가짜 모습이 양옆으로 빠져나간다 */
    unveil(fig, t, big) {
      const rig = fig?.rig?.on ? fig.rig : null, im = rig ? rig.snap() : fig?.querySelector('img'); if (!rig && !im?.naturalWidth) return; this.size(); const h = this.cv.getBoundingClientRect(), r = (rig ? rig.cv : im).getBoundingClientRect(), X = r.left - h.left, Y = r.top - h.top, w = r.width, H = r.height, N = 180, sw = im.naturalWidth || im.width, sh = im.naturalHeight || im.height, c2 = document.createElement('canvas'); c2.width = sw / 3 | 0; c2.height = sh / 3 | 0; const g = c2.getContext('2d'); g.drawImage(im, 0, 0, c2.width, c2.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .62; g.fillStyle = `rgb(${TINT[t]})`; g.fillRect(0, 0, c2.width, c2.height);
      this.add(big ? 1300 : 1100, (c, p) => {
        fig.classList.add('veil'); /* 물그림자가 실제로 그려진 뒤에 원래 그림을 감춘다 */
        const amp = 30 * Math.pow(1 - p, 1.7), wave = (s, i, dx, a, img2, k) => { const iw = img2 === im ? sw : c2.width, ih = img2 === im ? sh : c2.height; c.globalAlpha = a; for (let j = 0; j < N; j++) { const v = j / N; if (!rig && v > .8) break; c.globalAlpha = a * (rig ? 1 : 1 - clamp((v - .6) / .2)); const o = Math.sin(v * 15 + p * 17 * s) * amp * k * (.35 + v) + dx * (1 + .25 * Math.sin(v * 8 + i)); const y0 = Math.round((Y + v * H) * this.d) / this.d, y1 = Math.round((Y + (j + 1) / N * H) * this.d) / this.d; c.drawImage(img2, 0, v * ih, iw, ih / N, X + o, y0, w, y1 - y0); } };
        wave(1, 0, 0, 1, im, 1); c.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (const q of big ? [1, .55] : [1]) wave(s, q, s * w * .46 * ease(p) * q, .36 * Math.pow(1 - p, 1.2) * q, c2, 1.3);
      }, () => fig.classList.remove('veil'));
      this.glow(this.W / 2, Y + H * .3, this.W * .6, t, 500, .26); this.dust(this.W / 2, Y + H * .3, 24, t, 30);
    }
    /* 매듭이 풀린다: 가슴의 매듭이 느슨해지고, 맺혔던 것이 실처럼 풀려 오른다 */
    loosen(x, y, t = '흰') {
      this.size();
      const W = this.W, s = tone('thread', t), P = Array.from({ length: 11 }, (_, i) => ({ x: rnd(-.18, .18), d: i * .045, w: rnd(24, 48), a: rnd(-.5, .5), v: rnd(.16, .42), f: rnd(3, 6) }));
      this.glow(x, y, W * .42, t, 700, .55);
      setTimeout(() => this.add(1500, (c, p) => { if (!s) return; c.globalCompositeOperation = 'lighter'; for (const q of P) { const u = clamp((p - q.d) / (1 - q.d)); if (!u) continue; const len = this.H * .30 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2); c.save(); c.translate(x + W * q.x * (1 + u * 2.2) + Math.sin(u * q.f + q.a) * 22, y - this.H * q.v * ease(u)); c.rotate(q.a * (1 - u) + Math.sin(u * q.f) * .28); c.globalAlpha = .85 * Math.pow(1 - u, .8) * Math.min(1, u * 8); c.drawImage(s, -q.w / 2, -len / 2, q.w, len); c.restore(); } }), 180);
    }
    /* 밀렸다: 가장자리에서 먹이 스며든다 */
    ink(strong) {
      this.size();
      const W = this.W, H = this.H, a = tone('ink', '먹'), b = tone('ink', '피'), P = [[-.06, .30], [1.05, .20], [-.05, .60], [1.06, .55], ...(strong ? [[.12, .04], [.94, .74]] : [])].map(([x, y]) => ({ x: x * W, y: y * H, s: W * rnd(.44, .66), r: rnd(0, 6.28), d: rnd(0, .12) }));
      this.add(1050, (c, p) => { if (!a) return; for (const q of P) { const u = clamp((p - q.d) / .42), f = Math.min(11, u * 12 | 0); if (!u) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.r); const k = 1 - clamp((p - .55) / .45); for (const [im, s, al] of [[b, 1.12, .55], [a, 1, .82]]) { c.globalAlpha = al * k; const z = q.s * s; c.drawImage(im, f * 256, 0, 256, 256, -z / 2, -z / 2, z, z); } c.restore(); } });
    }
    /* 버티기: 엷은 원이 한 번 둘러선다 */
    hold(x, y) { this.size(); const s = tone('ring', '물'); this.glow(x, y, this.W * .6, '물', 500, .4); this.add(820, (c, p) => { if (!s) return; const r = this.W * (.92 + .06 * Math.sin(p * 3)); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(p * .5); c.globalAlpha = .8 * Math.sin(Math.min(1, p * 1.05) * Math.PI); c.drawImage(s, -r / 2, -r / 2, r, r); }); }
  }
  /* 아인의 손에서 보스에게: 방울은 소리의 고리로, 나머지는 넋빛 줄기로 건너간다 */
  Fx.prototype.send = function (x0, y0, x1, y1, t, kind) {
    this.size(); const W = this.W, s = tone('ring', t), th = tone('thread', t), mx = (x0 + x1) / 2 - W * .05, my = Math.min(y0, y1) - this.H * .07, at = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
    this.glow(x0, y0, W * .34, t, 520, .7);
    if (kind === 'call') for (let i = 0; i < 3; i++) this.add(620 + i * 60, (c, p) => { if (!s) return; const u = ease(clamp(p * 1.15 - i * .13)); if (!u) return; const [x, y] = at(u), r = W * (.10 + .34 * u); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 * (1 - clamp((p - .6) / .4)); c.translate(x, y); c.rotate(i + p); c.drawImage(s, -r / 2, -r / 2, r, r); });
    const P = Array.from({ length: kind === 'call' ? 10 : 22 }, () => ({ d: rnd(0, .34), w: rnd(-1, 1), s: rnd(1.2, 3.2), l: rnd(.6, 1) }));
    this.add(760, (c, p) => { c.globalCompositeOperation = 'lighter'; for (const q of P) { const u = clamp((p - q.d) / (1 - .34)); if (!u || u >= 1) continue; const e = u * u * (3 - 2 * u), [x, y] = at(e), [x2, y2] = at(Math.min(1, e + .04)), an = Math.atan2(y2 - y, x2 - x), sw = Math.sin(u * 5 + q.w * 4) * W * .05 * Math.sin(u * Math.PI); c.save(); c.translate(x - Math.sin(an) * sw, y + Math.cos(an) * sw); c.rotate(an + Math.PI / 2); c.globalAlpha = q.l * Math.sin(u * Math.PI); if (th) c.drawImage(th, -9, -W * .10, 18, W * .20); c.fillStyle = `rgb(${TINT[t]})`; c.beginPath(); c.arc(0, 0, q.s, 0, 7); c.fill(); c.restore(); } });
  };
  /* ── 카메라: 보는 사람은 아인 몇 걸음 뒤에 서 있다. 안개, 물방울, 지전은 아인보다 앞, 바로 눈앞을 지난다 ──
     layers: [요소, 깊이] 목록. 멀수록 조금, 가까울수록 크게 흔들려 손에 든 카메라처럼 보인다. 글씨와 손패는 흔들지 않는다. */
  for (const n of ['puff', 'drop', 'jijeon-near', 'leaf']) { img[n] = new Image(); img[n].src = src(n); }
  const WET = { yeoja: 1, nokdong: 1, geogeum: .7, naro: 1, palyoung: .25 }, LEAF = { palyoung: [0, 1, 1], geogeum: [2, 1], yeoja: [2, 3], naro: [0], nokdong: [3] };
  class Lens extends Fx {
    constructor(host, layers) { super(host); this.cv.className = 'cb-lens'; this.layers = layers; this.puffs = []; this.drops = []; this.k = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }; this.hurt = 0; this.pain = 0; }
    size() { const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(1, devicePixelRatio || 1); if (w && (this.cv.width !== Math.round(w * d) || this.cv.height !== Math.round(h * d))) { this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); } this.d = d; this.W = w; this.H = h; }
    start(region) { this.stop(); this.region = region; this.on = true; this.hurt = this.pain = 0; this.puffs = Array.from({ length: 9 }, (_, i) => this.puff(.12 + i * .10)); this.drops = []; this.gust = performance.now() + 2600; this.last = 0; this.size(); this.raf = requestAnimationFrame(t => this.tick(t)); }
    stop() { this.on = false; cancelAnimationFrame(this.raf); this.raf = 0; this.list = []; this.drops = []; if (this.W) this.c.clearRect(0, 0, this.cv.width, this.cv.height); for (const [e] of this.layers) if (e) { e.style.translate = ''; e.style.scale = ''; } }
    clear() { this.list = []; this.drops = []; }
    /* 안개 덩이: 저 앞에서 생겨 화면 밖으로 스쳐 지난다. 가운데는 비워 보스를 가리지 않는다 */
    puff(z = 1) { const s = Math.random() < .5 ? -1 : 1; return { z, x: s * rnd(.26, .74), y: rnd(.04, .40), r: rnd(0, 6.28), w: rnd(-.05, .05), k: rnd(0, 3) | 0, a: rnd(.55, 1), v: rnd(.05, .085), q: 0 }; }
    tick(now) {
      if (!this.on) return; this.raf = requestAnimationFrame(t => this.tick(t));
      const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016), c = this.c, t = now / 1000; this.last = now; if (!this.cv.clientWidth) return; if (this.cv.clientWidth !== this.W || this.cv.clientHeight !== this.H) this.size(); const W = this.W, H = this.H, k = this.k;
      /* 손에 든 카메라: 숨 쉬는 흔들림 + 맞을 때의 튕김 */
      for (const a of ['x', 'y', 'z']) { k['v' + a] += (-k[a] * 210 - k['v' + a] * 17) * dt; k[a] += k['v' + a] * dt; }
      const hx = Math.sin(t * .83) * 2.6 + Math.sin(t * 2.1 + 1) * 1, hy = Math.sin(t * 1.07 + 2) * 2.2 + Math.sin(t * 2.7) * .8;
      for (const [e, depth, base] of this.layers) if (e) { e.style.translate = `calc(${base || '0px'} + ${((hx + k.x) * depth).toFixed(2)}px) ${((hy + k.y) * depth).toFixed(2)}px`; e.style.scale = (1 + k.z * depth * .5).toFixed(4); }
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, W, H);
      const pf = img.puff, cw = pf.naturalWidth / 3, ch = pf.naturalHeight, vx = W * .5, vy = H * .42;
      if (cw) this.puffs.forEach((q, i) => { q.z -= (q.v + q.q) * dt; q.q *= Math.pow(.12, dt); q.r += q.w * dt; if (q.z <= .02) { this.puffs[i] = this.puff(); return; } const s = .30 / (q.z + .13), x = vx + q.x * W * s + (hx + k.x) * 2, y = vy + q.y * H * s * .8 + (hy + k.y) * 2, z = W * .95 * s, a = q.a * .92 * clamp((1 - q.z) * 3) * clamp(q.z * 7); c.save(); c.translate(x, y); c.rotate(q.r); c.globalAlpha = a; c.drawImage(pf, q.k * cw, 0, cw, ch, -z / 2, -z / 2, z, z); c.restore(); });
      if (now > this.gust) { this.gust = now + rnd(3800, 7600); this.leaves(rnd(1, 3) | 0); }
      this.list = this.list.filter(f => { const p = (now - f.t0) / f.ms; if (p >= 1) return false; if (p >= 0) { c.save(); try { f.draw(c, p); } catch (e) { this.error = String(e); } c.restore(); } return true; });
      /* 렌즈에 맺힌 물방울: 잠깐 머물다 무거워지면 흘러내린다 */
      const dp = img.drop, dw = dp.naturalWidth / 4; if (dw) this.drops = this.drops.filter(q => { q.t += dt; const m = q.t - q.hold; if (m > 0 && q.run) { q.vy = Math.min(H * .9, q.vy + H * .5 * dt * (1 + Math.sin(q.t * 9 + q.y))); q.y += q.vy * dt; q.x += Math.sin(q.t * 6 + q.k) * 6 * dt; } const a = clamp(q.t * 14) * (q.run ? 1 : 1 - clamp(m / .9)); if (a <= 0 || q.y > H + 40) return false; const z = q.s * (1 + .25 * (1 - clamp(q.t * 9))); if (q.run && m > 0) { const len = Math.min(q.y - q.y0, H * .16); const g = c.createLinearGradient(0, q.y - len, 0, q.y); g.addColorStop(0, '#d8e8ff00'); g.addColorStop(1, '#d8e8ff4d'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(q.x - z * .16, q.y - len, z * .32, len); } c.globalAlpha = a; const st = q.run && m > 0 ? 1.25 : 1; c.drawImage(dp, q.k * dw, 0, dw, dp.naturalHeight, q.x - z / 2, q.y - z * st / 2, z, z * st); return true; });
      /* 결계가 얇아지면 눈가가 어두워지고 맥박처럼 조인다 */
      this.pain += (this.hurt - this.pain) * Math.min(1, dt * 3); if (this.pain > .02) { const b = this.pain * (.75 + .25 * Math.pow(Math.abs(Math.sin(t * 2.6)), 6)), g = c.createRadialGradient(vx, H * .45, H * (.42 - .10 * b), vx, H * .45, H * .66); g.addColorStop(0, '#1a020400'); g.addColorStop(1, `rgba(40,4,6,${.85 * b})`); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H); }
    }
    kick(x, y, z = 0) { this.k.vx += x * 26; this.k.vy += y * 26; this.k.vz += z * 26; }
    push(v) { for (const q of this.puffs) q.q += v * rnd(.7, 1.2); }
    wet(n) { if (!this.W) return; for (let i = 0; i < n * (WET[this.region] ?? 1); i++) { const e = Math.random() < .72, x = e ? (Math.random() < .5 ? rnd(.02, .24) : rnd(.76, .98)) : rnd(.24, .76), y = rnd(.10, .72), s = Math.pow(Math.random(), 1.8) * 52 + 12; this.drops.push({ x: x * this.W, y: y * this.H, y0: y * this.H, s, k: rnd(0, 4) | 0, t: -rnd(0, .12), hold: rnd(.5, 1.9), run: s > 32, vy: 0 }); } if (this.drops.length > 42) this.drops.splice(0, this.drops.length - 42); }
    leaves(n) { const s = img.leaf, K = LEAF[this.region] || [1], w = s.naturalWidth / 4, h = s.naturalHeight; if (!w) return; for (let i = 0; i < n; i++) { const k = K[rnd(0, K.length) | 0], y = rnd(.15, .7), d = Math.random() < .5 ? -1 : 1, z = rnd(.30, .62), r = rnd(0, 6.28), dy = rnd(-.10, .18); setTimeout(() => this.on && this.add(rnd(900, 1500), (c, p) => { const e = this.W * z; c.translate(this.W * (d > 0 ? -.3 + 1.6 * p : 1.3 - 1.6 * p), this.H * (y + dy * p) + Math.sin(p * 9 + r) * 22); c.rotate(r + p * 5 * d); c.scale(1, .55 + .45 * Math.cos(p * 11)); c.globalAlpha = .75; c.drawImage(s, k * w, 0, w, h, -e / 2, -e / 2, e, e * h / w); }), i * 240); } }
    /* 이겼다: 맞은 자리의 기운이 이쪽까지 밀려와 눈앞을 지난다 */
    hit(kind, x, y, t, big) {
      this.size(); const W = this.W, H = this.H, m = big ? 1.5 : 1;
      if (kind === 'guard') { this.kick(3, -4, .05 * m); this.push(.35);
        const s = img['jijeon-near'], w = s.naturalWidth / 3, h = s.naturalHeight; if (w) for (let i = 0; i < 7 * m; i++) { const a = i * 2.4 + rnd(0, .8), q = { k: i % 3, f: rnd(4, 8), r: rnd(-1, 1) }; setTimeout(() => this.on && this.add(rnd(760, 1050), (c, p) => { const z = p * p, e = W * (.05 + .95 * z); c.translate(x + Math.cos(a) * W * 1.05 * z, y + Math.sin(a) * H * .62 * z); c.rotate(q.r + p * q.f * .4); c.scale(.35 + .65 * Math.abs(Math.cos(p * q.f)), 1); c.globalAlpha = .92 * clamp(p * 5) * (1 - clamp((p - .85) / .15)); c.drawImage(s, q.k * w, 0, w, h, -e * w / h / 2, -e / 2, e * w / h, e); }), 380 + i * 55); } }
      else if (kind === 'break') { this.kick(-6 * m, 0, .04); this.push(.7); const s = tone('puff', t), w = img.puff.naturalWidth / 3; if (s) for (const d of [-1, 1]) for (const o of [0, 1]) this.add(1000 + o * 160, (c, p) => { const e = W * (.6 + 1.5 * p); c.globalCompositeOperation = 'lighter'; c.translate(x + d * W * (.08 + 1.05 * p * p), y + H * (.04 + .16 * o) * (1 + p)); c.rotate(d * p * .8 + o); c.globalAlpha = .34 * Math.sin(Math.min(1, p * 1.1) * Math.PI); c.drawImage(s, o * w, 0, w, img.puff.naturalHeight, -e / 2, -e / 2, e, e); }); }
      else { this.kick(0, 9 * m, .10 * m); this.push(1.5 * m); setTimeout(() => this.on && this.kick(0, 5, .05), 170); const s = tone('ring', t); for (const [at, a] of [[0, .5], [170, .34]]) setTimeout(() => this.on && s && this.add(620, (c, p) => { const e = W * (.4 + 3.4 * p * p); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(p); c.globalAlpha = a * m * (1 - p); c.drawImage(s, -e / 2, -e / 2, e, e); }), at); }
      this.sparks(x, y, t, 12 * m);
    }
    /* 초점이 나간 빛 알갱이가 렌즈로 날아온다 */
    sparks(x, y, t, n) { const P = Array.from({ length: n | 0 }, () => ({ a: rnd(0, 6.28), v: rnd(.4, 1.2), s: rnd(.012, .036), d: rnd(0, .3), l: rnd(.14, .4) })); this.add(1300, (c, p) => { c.globalCompositeOperation = 'lighter'; for (const q of P) { const u = clamp((p - q.d) / (1 - q.d)); if (!u) continue; const z = u * u, X = x + Math.cos(q.a) * this.W * q.v * z, Y = y + Math.sin(q.a) * this.H * .6 * q.v * z - this.H * .05 * u, r = this.W * q.s * (.15 + 1.6 * z); c.globalAlpha = q.l * Math.min(1, u * 6) * (1 - z); c.fillStyle = `rgb(${TINT[t]})`; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } }); }
    /* 밀렸다: 카메라가 뒤로 밀리고, 안개가 덮쳐 오고, 물이 렌즈에 튄다. 먹은 눈가에서 스며든다 */
    blow(strong, block) { this.size(); const m = block ? .45 : strong ? 1.5 : 1; this.kick(rnd(-9, 9) * m, 13 * m, .16 * m); this.surge(block ? 2 : 4); this.push(2.2 * m); this.wet(block ? 6 : strong ? 26 : 17); if (block) return; this.ink(strong); if (this.region === 'palyoung' || this.region === 'geogeum') this.leaves(3); }
    surge(n) { const s = img.puff, w = s.naturalWidth / 3; if (!w) return; for (let i = 0; i < n; i++) { const a = i * 2.1 + rnd(0, 1), k = i % 3; this.add(rnd(780, 1150), (c, p) => { const e = this.W * (.35 + 2.3 * p * p); c.translate(this.W * .5 + Math.cos(a) * this.W * .75 * p * p, this.H * .42 + Math.sin(a) * this.H * .32 * p * p); c.rotate(a + p * .5); c.globalAlpha = .95 * Math.sin(Math.min(1, p * 1.05) * Math.PI); c.drawImage(s, k * w, 0, w, s.naturalHeight, -e / 2, -e / 2, e, e); }); } }
    /* 매듭이 풀린다: 넋빛 실이 눈앞을 스쳐 올라간다 */
    untie(x, y, t) { this.size(); const s = tone('thread', t); this.sparks(x, y, t, 16); if (!s) return; const P = Array.from({ length: 5 }, (_, i) => ({ x: (i - 2) * .30 + rnd(-.08, .08), r: rnd(-.5, .5), d: i * .05 })); this.add(1500, (c, p) => { c.globalCompositeOperation = 'lighter'; for (const q of P) { const u = clamp((p - q.d) / (1 - .25)); if (!u || u >= 1) continue; const e = u * u, len = this.H * (.12 + .75 * e), w = this.W * (.03 + .16 * e); c.save(); c.translate(x + q.x * this.W * (.2 + 1.5 * e), y - this.H * (.05 + .30 * e) + this.H * .16 * u); c.rotate(q.r * (1 + u)); c.globalAlpha = .34 * Math.sin(u * Math.PI); c.drawImage(s, -w / 2, -len / 2, w, len); c.restore(); } }); }
  }
  Fx.Lens = Lens;
  window.HYBattleFx = Fx;
})();
