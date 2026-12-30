/* v97 타격 연출. 칼이 아니라 굿에서 가져온다.
   맞서기 = 북 울림(붓으로 그은 원이 퍼진다) · 지키기 = 지전(오린 종이가 돌아 오르며 감싼다) · 끊기 = 허상 벗기기(물에 비친 모습처럼 일렁이다 흩어진다)
   매듭이 풀리면 = 넋빛이 실처럼 풀려 오른다 · 밀리면 = 먹이 번진다. 그림은 assets/battle-v97 의 ring, jijeon, ink, thread, knot. */
(() => {
  'use strict';
  const HERE = document.currentScript?.src || location.href, src = n => new URL(`../assets/battle-v97/${n}.webp`, HERE).href;
  const TINT = { 당: [255, 220, 164], 물: [138, 208, 255], 저승: [208, 176, 255], 먹: [14, 9, 12], 피: [176, 44, 28], 흰: [255, 246, 226] };
  const img = {}, tinted = {}, ease = t => 1 - Math.pow(1 - t, 3), clamp = v => Math.max(0, Math.min(1, v)), rnd = (a, b) => a + Math.random() * (b - a);
  for (const n of ['ring', 'jijeon', 'ink', 'thread', 'knot']) { img[n] = new Image(); img[n].src = src(n); }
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
      const im = fig?.querySelector('img'); if (!im?.naturalWidth) return; this.size(); const h = this.cv.getBoundingClientRect(), r = im.getBoundingClientRect(), X = r.left - h.left, Y = r.top - h.top, w = r.width, H = r.height, N = 180, sw = im.naturalWidth, sh = im.naturalHeight, c2 = document.createElement('canvas'); c2.width = sw / 3 | 0; c2.height = sh / 3 | 0; const g = c2.getContext('2d'); g.drawImage(im, 0, 0, c2.width, c2.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .62; g.fillStyle = `rgb(${TINT[t]})`; g.fillRect(0, 0, c2.width, c2.height);
      fig.classList.add('veil');
      this.add(big ? 1300 : 1100, (c, p) => {
        const amp = 30 * Math.pow(1 - p, 1.7), wave = (s, i, dx, a, img2, k) => { const iw = img2 === im ? sw : c2.width, ih = img2 === im ? sh : c2.height; c.globalAlpha = a; for (let j = 0; j < N; j++) { const v = j / N, o = Math.sin(v * 15 + p * 17 * s) * amp * k * (.35 + v) + dx * (1 + .25 * Math.sin(v * 8 + i)); const y0 = Math.round((Y + v * H) * this.d) / this.d, y1 = Math.round((Y + (j + 1) / N * H) * this.d) / this.d; c.drawImage(img2, 0, v * ih, iw, ih / N, X + o, y0, w, y1 - y0); } };
        wave(1, 0, 0, 1, im, 1); c.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (const q of big ? [1, .55] : [1]) wave(s, q, s * w * .46 * ease(p) * q, .36 * Math.pow(1 - p, 1.2) * q, c2, 1.3);
      }, () => fig.classList.remove('veil'));
      this.glow(this.W / 2, Y + H * .3, this.W * .6, t, 500, .26); this.dust(this.W / 2, Y + H * .3, 24, t, 30);
    }
    /* 매듭이 풀린다: 가슴의 매듭이 느슨해지고, 맺혔던 것이 실처럼 풀려 오른다 */
    loosen(x, y, t = '흰') {
      this.size();
      const W = this.W, s = tone('thread', t), P = Array.from({ length: 11 }, (_, i) => ({ x: rnd(-.18, .18), d: i * .045, w: rnd(24, 48), a: rnd(-.5, .5), v: rnd(.16, .42), f: rnd(3, 6) }));
      this.add(620, (c, p) => { const k = img.knot; if (!k.naturalWidth) return; const q = W * .32 * (1 + .5 * ease(p)); c.globalAlpha = p < .25 ? p * 4 : 1 - clamp((p - .3) / .7); c.translate(x, y); c.rotate(.5 * p); c.scale(1, 1 - .5 * ease(p)); c.shadowColor = `rgb(${TINT[t]})`; c.shadowBlur = 24; c.drawImage(k, -q / 2, -q * .357, q, q * .714); });
      setTimeout(() => this.add(1500, (c, p) => { if (!s) return; c.globalCompositeOperation = 'lighter'; for (const q of P) { const u = clamp((p - q.d) / (1 - q.d)); if (!u) continue; const len = this.H * .30 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2); c.save(); c.translate(x + W * q.x * (1 + u * 2.2) + Math.sin(u * q.f + q.a) * 22, y - this.H * q.v * ease(u)); c.rotate(q.a * (1 - u) + Math.sin(u * q.f) * .28); c.globalAlpha = .85 * Math.pow(1 - u, .8) * Math.min(1, u * 8); c.drawImage(s, -q.w / 2, -len / 2, q.w, len); c.restore(); } }), 180);
    }
    /* 밀렸다: 가장자리에서 먹이 스며든다 */
    ink(strong) {
      this.size();
      const W = this.W, H = this.H, a = tone('ink', '먹'), b = tone('ink', '피'), P = [[-.06, .30], [1.05, .20], [-.05, .60], [1.06, .55], ...(strong ? [[.12, .04], [.94, .74]] : [])].map(([x, y]) => ({ x: x * W, y: y * H, s: W * rnd(.62, .92), r: rnd(0, 6.28), d: rnd(0, .12) }));
      this.add(1050, (c, p) => { if (!a) return; for (const q of P) { const u = clamp((p - q.d) / .42), f = Math.min(11, u * 12 | 0); if (!u) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.r); const k = 1 - clamp((p - .55) / .45); for (const [im, s, al] of [[b, 1.09, .75], [a, 1, .94]]) { c.globalAlpha = al * k; const z = q.s * s; c.drawImage(im, f * 256, 0, 256, 256, -z / 2, -z / 2, z, z); } c.restore(); } });
    }
    /* 버티기: 엷은 원이 한 번 둘러선다 */
    hold(x, y) { this.size(); const s = tone('ring', '물'); this.glow(x, y, this.W * .6, '물', 500, .4); this.add(820, (c, p) => { if (!s) return; const r = this.W * (.92 + .06 * Math.sin(p * 3)); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(p * .5); c.globalAlpha = .8 * Math.sin(Math.min(1, p * 1.05) * Math.PI); c.drawImage(s, -r / 2, -r / 2, r, r); }); }
  }
  /* 굿의 동작 그림: 먹이 번지듯 화면에 스며 나왔다가 스러진다. 그림은 천천히 옆으로 흐른다. pan 은 [시작, 끝] 가로 위치 0~1 */
  Fx.prototype.reveal = function (im, pan = [.3, .7], ms = 2100) {
    const ink = tone('ink', '먹'), off = document.createElement('canvas'), o = off.getContext('2d');
    this.add(ms, (c, p) => {
      if (!im.naturalWidth) return; const W = this.W, H = this.H, d = this.d; if (off.width !== this.cv.width || off.height !== this.cv.height) { off.width = this.cv.width; off.height = this.cv.height; }
      o.setTransform(d, 0, 0, d, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, W, H);
      const u = clamp(p / .30), f = Math.min(11, u * 12 | 0), z = Math.max(W, H * .62) * (.5 + 3.1 * u * u); if (ink && u < .92) { o.drawImage(ink, f * 256, 0, 256, 256, W * .5 - z / 2, H * .40 - z / 2, z, z); o.drawImage(ink, f * 256, 0, 256, 256, W * .5 - z * .42, H * .40 - z * .45, z * .8, z * .8); } else { o.fillStyle = '#000'; o.fillRect(0, 0, W, H); }
      o.globalCompositeOperation = 'source-in'; const k = Math.max(W / im.naturalWidth, H * .94 / im.naturalHeight) * (1.05 + .05 * p), w = im.naturalWidth * k, h = im.naturalHeight * k, q = pan[0] + (pan[1] - pan[0]) * ease(clamp((p - .06) / .8));
      o.fillStyle = '#05070d'; const g = o.createLinearGradient(0, 0, 0, H); o.drawImage(im, -(w - W) * q, 0, w, Math.max(h, H)); o.globalCompositeOperation = 'source-atop'; g.addColorStop(.5, '#05070d00'); g.addColorStop(.84, '#05070de6'); g.addColorStop(1, '#05070d'); o.fillStyle = g; o.fillRect(0, 0, W, H);
      c.globalAlpha = 1 - clamp((p - .84) / .16); c.drawImage(off, 0, 0, W, H);
    });
  };
  window.HYBattleFx = Fx;
})();
