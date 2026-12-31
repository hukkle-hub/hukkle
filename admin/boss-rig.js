/* 보스를 입체로 움직인다. 그림(boss-지역.webp, _atk.webp)과 지도(_map.webp: 빨강=깊이, 초록=흔들림, 파랑=빛)를 그물에 입혀
   숨쉬기·고개·옷자락·등불을 움직이고, 카메라가 돌 때 앞뒤가 다르게 밀린다. 그림을 바꾸면 지도도 같은 이름으로 바꾼다.
   바꿔 끼울 것은 HY_BOSS_RIG 에만 있다. 좌표는 모두 그림 안의 비율(왼쪽 위 0,0). */
window.HY_BOSS_RIG = {
  depth: .34,                                       // 앞뒤 두께
  /* head: 고개가 도는 중심과 크기, 각도. arms: 어깨에서 도는 팔 [어깨x, 어깨y, 손x, 손y, 굵기, 각도]. hang: 매달린 것(등불) [매단x, 매단y, 끝x, 끝y, 굵기]
     cloth: 옷자락 세기, wind: 바람 빠르기, glow: 빛의 맥박 [빠르기, 세기], tint: 맞았을 때 도는 빛 */
  yeoja: { head: [.52, .20, .17, .075], arms: [[.34, .34, .20, .60, .15, .10], [.68, .36, .83, .56, .14, -.10]], hang: [], cloth: 1.15, wind: .9, glow: [1.5, .75], foot: .93, close: [.52, .15, 2.5] },
  nokdong: { head: [.49, .13, .24, .05], arms: [[.32, .30, .30, .55, .13, .035]], hang: [[.73, .55, .74, .75, .13]], cloth: .9, wind: .7, glow: [2.1, .9], foot: .97, close: [.50, .10, 2.3] },
  palyoung: { head: [.50, .47, .10, .05], arms: [], hang: [[.22, .24, .16, .42, .09], [.80, .24, .84, .42, .09]], cloth: .9, wind: 1.1, glow: [1.1, .9], foot: .95, close: [.50, .44, 2.4], heavy: 1 },
  geogeum: { head: [.47, .19, .19, .06], arms: [[.74, .33, .85, .26, .11, .16]], hang: [], cloth: 1.25, wind: 1.2, glow: [2.6, .8], foot: .97, close: [.47, .17, 2.3] },
  naro: { head: [.50, .24, .28, .055], arms: [[.68, .42, .92, .34, .16, .09]], hang: [], cloth: 1.3, wind: .8, glow: [1.3, .85], foot: .90, close: [.50, .18, 2.2] }
};
(() => {
  'use strict';
  const C = window.HY_BOSS_RIG, GX = 40, GY = 64, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const VS = `precision highp float;attribute vec2 uv;attribute vec4 w;attribute vec4 b;varying vec2 v;varying float vz;
  uniform vec4 R;uniform vec2 asp;uniform float t,D,cloth,wind,gust,breath,lean,sag,yaw,pitch,rise,foot;uniform vec3 head;uniform vec4 arm0,arm1,hang0,hang1;uniform vec3 cam;uniform vec4 view;uniform float zoom;
  vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
  void main(){v=uv;vec2 p=vec2((uv.x-.5)*asp.x,uv.y*asp.y);float up=clamp((foot-uv.y)/foot,0.,1.);float z=(w.x-.45)*D;
    /* 옷자락: 아래로 갈수록, 가장자리일수록 크게. 두 박자를 겹쳐 되풀이로 보이지 않게 한다 */
    float sk=w.y*(.35+.65*uv.y)*cloth;float a1=t*wind*1.7-uv.y*7.+uv.x*4.,a2=t*wind*2.9-uv.y*13.+uv.x*9.;
    p.x+=(sin(a1)*.020+sin(a2)*.008+gust*(.05+.03*sin(a2)))*sk;p.y+=sin(a1*.8+1.)*.007*sk;z+=cos(a1)*.05*sk+gust*.06*sk;
    /* 매달린 것은 저 혼자 흔들린다 */
    p=rot(p,vec2((hang0.x-.5)*asp.x,hang0.y*asp.y),hang0.z*b.z);p=rot(p,vec2((hang1.x-.5)*asp.x,hang1.y*asp.y),hang1.z*b.w);
    /* 팔 */
    p=rot(p,vec2((arm0.x-.5)*asp.x,arm0.y*asp.y),arm0.z*b.x);z+=arm0.w*b.x;p=rot(p,vec2((arm1.x-.5)*asp.x,arm1.y*asp.y),arm1.z*b.y);z+=arm1.w*b.y;
    /* 숨: 가슴이 차오르고 어깨가 들린다 */
    float chest=exp(-pow((uv.y-.36)/.16,2.));z+=breath*.045*chest;p.x*=1.+breath*.010*chest;p.y-=breath*.010*up*asp.y*.55;
    /* 고개 */
    p=rot(p,vec2((R.x-.5)*asp.x,R.y*asp.y),head.x*w.z);p.x+=head.y*w.z*(.6+z*2.);p.y+=head.z*w.z*asp.y;z+=head.z*w.z*1.2;
    /* 무게: 발은 땅에 두고 위로 갈수록 기운다 */
    p.x+=sin(t*.43)*.012*up*up+sin(t*.71+2.)*.006*up;p.y+=sag*up*up*asp.y;z+=lean*up*up;p.y+=lean*.10*up*up*asp.y;
    vec3 q=vec3(p.x,p.y-asp.y*.45,z);float cy=cos(yaw),sy=sin(yaw);q.xz=vec2(q.x*cy+q.z*sy,-q.x*sy+q.z*cy);float cp=cos(pitch),sp=sin(pitch);q.yz=vec2(q.y*cp-q.z*sp,q.y*sp+q.z*cp);
    float k=1.9/max(.35,1.9-q.z-cam.z);q.xy=(q.xy-cam.xy)*k*zoom+cam.xy;vz=z;
    vec2 s=vec2(q.x,q.y+asp.y*.45);gl_Position=vec4(view.x+s.x*view.z,view.y-s.y*view.w,0.,1.);}`;
  const FS = `precision highp float;varying vec2 v;varying float vz;uniform sampler2D A,M;uniform vec2 px;uniform float t,fade,cut,glow,dark,flash,heat,ash;uniform vec2 low;uniform vec4 amb;uniform vec3 key,tint;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+9.)*.17;}
  void main(){vec4 c=texture2D(A,v);if(c.a<.004)discard;c.rgb/=max(c.a,.004);vec4 m=texture2D(M,v);
    /* 깊이에서 굴곡을 얻어 빛을 다시 비춘다. key: 빛이 오는 곳과 세기 */
    float e=.010;vec3 N=normalize(vec3((texture2D(M,v-vec2(e,0)).r-texture2D(M,v+vec2(e,0)).r)*2.4,(texture2D(M,v-vec2(0,e)).r-texture2D(M,v+vec2(0,e)).r)*2.4,.55));
    vec3 L=normalize(vec3(key.xy-v,.35));float d=max(0.,dot(N,L)),fall=1./(1.+dot(key.xy-v,key.xy-v)*5.);float lum=dot(c.rgb,vec3(.3,.59,.11));
    vec3 o=c.rgb*(1.-dark*.86);o+=c.rgb*tint*d*fall*key.z*1.5+tint*pow(d,6.)*fall*key.z*.16*(.3+lum);
    vec3 own=c.rgb/max(.2,max(c.r,max(c.g,c.b)));o+=c.rgb*m.b*glow*.9+own*m.b*m.b*max(0.,glow)*.30;o=mix(o,o*vec3(1.16,.86,.78),heat*.8);o+=c.rgb*flash;
    /* 서 있는 곳의 빛에 물든다: 제 배경의 노을이나 촛불 빛을 누르고, 그 장소의 색과 달빛 테두리를 입힌다 */
    if(amb.a>0.){float y=dot(o,vec3(.3,.59,.11));vec3 k=amb.rgb/max(.05,dot(amb.rgb,vec3(.3,.59,.11)));vec3 q=mix(vec3(y),o,.62)*mix(vec3(1.),k,.72)*.90;o=mix(o,q,amb.a*(1.-.75*m.b*clamp(glow+.5,0.,1.)));o*=1.-.34*amb.a*smoothstep(.35,.95,v.y);
      float r=c.a*(1.-texture2D(A,v+vec2(.016,-.008)).a);o+=k*r*.42*amb.a;}
    float a=c.a*fade*(1.-smoothstep(low.x,low.y,v.y));
    /* cut: 연기처럼 이어지며 다른 자세로 바뀐다. ash: 아래에서부터 빛이 되어 풀려 오른다 */
    float z=fb(v*vec2(5.,7.)+vec2(0.,t*.12));if(cut>0.){float k=smoothstep(cut*1.25-.25,cut*1.25,z);a*=k;o+=tint*(1.-k)*k*1.1;}
    if(ash>0.){float q=z*.55+(1.-v.y)*.62;float k=smoothstep(ash*1.35-.16,ash*1.35-.02,q);float r=smoothstep(.0,.12,k)*(1.-smoothstep(.12,1.,k));o+=vec3(1.,.86,.55)*r*1.3;a*=k;}
    gl_FragColor=vec4(o*a,a);}`;
  const load = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(Error(u)); i.src = u; });
  /* 끝에서 살짝 넘쳤다 돌아오는 용수철 하나로 몸짓을 잇는다 */
  class Spring { constructor(v = 0, k = 120, d = 14) { this.x = this.to = v; this.v = 0; this.k = k; this.d = d; } step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += ((this.to - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; } set(v) { this.x = this.to = v; this.v = 0; } }
  class BossRig {
    constructor(fig) { this.fig = fig; this.on = false; const cv = this.cv = document.createElement('canvas'); cv.className = 'cb-rig'; cv.setAttribute('aria-hidden', 'true'); }
    gl2() {
      if (this.gl) return true; const gl = this.cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true, depth: false }); if (!gl) return false;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, P = this.P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
      const id = []; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x; id.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1); } this.count = id.length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW);
      this.loc = {}; this.u = n => this.loc[n] ??= gl.getUniformLocation(P, n); gl.uniform1i(this.u('A'), 0); gl.uniform1i(this.u('M'), 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.stop(); this.gl = null; }); this.gl = gl; return true;
    }
    /* 그물 한 벌: 점마다 깊이·흔들림·고개·팔·매달림의 몫을 미리 재어 둔다 */
    async mesh(url, cfg, atk) {
      const g = cfg.cut; let [im, mp, mk] = await Promise.all([load(url), load(g ? g + '.webp' : url.replace('.webp', '_map.webp')), g ? load(g + '-m.webp') : null]); if (mk) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(mk, 0, 0, k.width, k.height); im = k; } const gl = this.gl, c = document.createElement('canvas'); c.width = GX + 1; c.height = GY + 1; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(mp, 0, 0, GX + 1, GY + 1); const d = x.getImageData(0, 0, GX + 1, GY + 1).data, A = im.height / im.width, V = [];
      const seg = (px, py, q) => { const ax = q[0], ay = q[1] * A, bx = q[2], by = q[3] * A, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, k = ((px - ax) * dx + (py * A - ay) * dy) / l, m = clamp(k, 0, 1.6), D = Math.hypot(px - ax - dx * m, py * A - ay - dy * m); return ss(0, .55, k) * (1 - ss(q[4] * .55, q[4] * 1.25, D)); };
      const hd = cfg.head, ar = atk ? [] : cfg.arms, hg = atk ? [] : cfg.hang;
      for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const u = i / GX, v = j / GY, o = (j * (GX + 1) + i) * 4, r = Math.hypot((u - hd[0]) / hd[2], (v * A - hd[1] * A) / (hd[2] * 1.25)), up = v < hd[1] ? 1 : 1 - ss(0, hd[2] * 1.3 / A, v - hd[1]); V.push(u, v, d[o] / 255, d[o + 1] / 255, (1 - ss(.75, 1.6, r)) * up, 0, ar[0] ? seg(u, v, ar[0]) : 0, ar[1] ? seg(u, v, ar[1]) : 0, hg[0] ? seg(u, v, hg[0]) : 0, hg[1] ? seg(u, v, hg[1]) : 0); }
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
      const tex = (i, mul) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mul); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      return { vb, img: tex(im, true), map: tex(mp, false), A };
    }
    async start(region, url, own) { if (this.slow) return false;
      const cfg = own || C[region]; this.stop(); if (!cfg) return false; const key = this.key = Symbol();
      try { if (!this.gl2()) return false; const m = cfg.cut ? [await this.mesh(url, cfg), null] : await Promise.all([this.mesh(url + '.webp', cfg), this.mesh(url + '_atk.webp', cfg, 1)]); if (this.key !== key) return false; this.free(); this.idle = m[0]; this.atk = m[1]; } catch (e) { this.error = String(e); return false; }
      this.cfg = cfg; this.region = region; const s = (v, k, d) => new Spring(v, k, d);
      this.s = { lean: s(0, 90, 11), sag: s(0, 22, 9), yaw: s(0, 60, 11), pitch: s(0, 60, 11), hx: s(0, 70, 9), hy: s(0, 70, 11), hz: s(0, 60, 11), arm: s(0, 60, 10), gust: s(0, 30, 5), glow: s(0, 40, 9), key: s(0, 40, 9), heat: s(0, 26, 9), dark: s(0, 14, 7), cx: s(0, 26, 10.4), cy: s(0, 26, 10.4), cz: s(0, 60, 12), zoom: s(1, 18, 8.4), fz: s(0, 120, 12) };
      this.mix = 0; this.mixTo = 0; this.ash = 0; this.ashTo = 0; this.flash = 0; this.anger = 0; this.look = 0; this.t = Math.random() * 40; this.tint = [1, .82, .55]; this.kp = [.2, .2]; this.on = true; this.last = 0; this.n = 0; this.p0 = undefined; this.eased = 0; this.focus = 0; this.fz = 0; this.fig.append(this.cv); this.fig.classList.add('rigged'); this.fit(); this.raf = requestAnimationFrame(n => this.tick(n));
      this.mo ??= new MutationObserver(() => this.read()); this.was = new Set(this.fig.classList); this.mo.observe(this.fig, { attributes: true, attributeFilter: ['class'] }); return true;
    }
    free() { const gl = this.gl; for (const m of [this.idle, this.atk]) if (m && gl) { gl.deleteTexture(m.img); gl.deleteTexture(m.map); gl.deleteBuffer(m.vb); } this.idle = this.atk = null; }
    stop() { this.on = false; this.key = null; cancelAnimationFrame(this.raf); this.mo?.disconnect(); this.cv.remove(); this.fig.classList.remove('rigged'); }
    /* 캔버스는 보스보다 넉넉하게 깔아 팔과 등불이 밖으로 나와도 잘리지 않게 한다 */
    fit() {
      if (!this.on) return; const b = this.fig.parentElement, W = b.clientWidth, H = b.clientHeight, fh = this.fig.clientHeight, fw = this.fig.clientWidth; if (!W || !fh) return; this.box = { W, H, fw, fh, top: this.fig.offsetTop, left: this.fig.offsetLeft }; const w = W * 1.7, h = H * 1.06, d = Math.min(1.35, devicePixelRatio || 1) * (W > 600 ? .8 : 1) * (this.low || 1);
      Object.assign(this.cv.style, { width: `${w}px`, height: `${h}px`, left: `${(fw - w) / 2}px`, top: `${-this.fig.offsetTop - H * .03}px` }); const cw = Math.round(w * d), ch = Math.round(h * d); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; } this.vw = w; this.vh = h; this.y0 = this.fig.offsetTop + H * .03; this.atkH = parseFloat(getComputedStyle(this.fig).getPropertyValue('--atk')) / 100 || 1.1;
    }
    /* 전투 코드는 예전처럼 이름표만 붙였다 뗀다. 그것을 몸짓으로 옮긴다 */
    read() {
      const now = new Set(this.fig.classList), add = k => now.has(k) && !this.was.has(k), del = k => !now.has(k) && this.was.has(k), s = this.s;
      if (add('rush')) { this.mixTo = this.atk ? 1 : 0; s.lean.v += 1.6; s.gust.v += 5; s.glow.to = 1.3; } if (del('rush')) { this.mixTo = 0; s.lean.to = 0; s.glow.to = 0; s.gust.v -= 3; }
      if (add('lunge')) { s.lean.v += 4.4; s.cz.v += 2.5; s.pitch.v += .8; s.yaw.v += (Math.random() < .5 ? -1 : 1) * .9; s.gust.v += 7; this.flash = .25; }
      this.was = now;
    }
    /* 맞는 순간: 뒤로 밀리고 고개가 젖혀지고 옷자락이 뒤늦게 따라온다 */
    hit(tint, m = 1) { if (!this.on) return; const s = this.s, d = Math.random() < .5 ? -1 : 1; this.tint = tint; this.kp = [.5 + d * .25, .32]; s.lean.v -= 4.4 * m; s.cz.v -= 1.6 * m; s.hx.v += d * 2.1 * m; s.hy.v += d * .5 * m; s.hz.v -= .5 * m; s.yaw.v += d * 1.5 * m; s.gust.v += d * 7 * m; s.arm.v += 5 * m; s.key.x = 1.5 * m; this.flash = .55 * m; }
    /* 수를 겨눌 때: 몸을 낮추고 이쪽을 본다. 강수면 빛이 차오르고 붉어진다 */
    aim(kind, strong) { if (!this.on) return; const s = this.s; this.look = kind === 'strike' ? .9 : kind === 'break' ? -.9 : 0; s.lean.to = strong ? .16 : .07; s.glow.to = strong ? .9 : .25; s.heat.to = strong ? .55 : 0; s.arm.to = strong ? 1 : .45; s.hz.to = strong ? .02 : .008; s.gust.v += 2.4; }
    /* 매듭이 풀릴수록 어깨가 내려앉고 빛이 잔잔해진다 */
    ease(n) { if (!this.on) return; const s = this.s; this.eased = n; s.sag.to = .006 * n; s.key.x = .9; this.tint = [1, .86, .58]; this.kp = [.5, .4]; s.hz.v += .35; s.gust.v += 4; s.lean.v -= 1.2; }
    /* 지금 모습 그대로의 그림 한 장. 물그림자 효과가 가져다 쓴다 */
    snap() { const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; this.paint(); c.getContext('2d').drawImage(this.cv, 0, 0); return c; }
    part(ms = 2600) { this.ashTo = 1; this.ashV = 1000 / ms; const s = this.s; s.lean.to = -.05; s.sag.to = 0; s.hz.to = -.02; s.heat.to = 0; s.glow.to = .8; s.key.to = .7; this.kp = [.5, .1]; }
    /* 첫 등장: 어둠 속 얼굴 가까이에서 시작해 물러나며 온몸이 드러난다 */
    enter() {
      if (!this.on) return Promise.resolve(); const s = this.s, [x, y, z] = this.cfg.close; s.zoom.set(z); s.zoom.to = z * .96; s.cx.set(x); s.cy.set(y); this.focus = 1; s.dark.set(1); s.dark.to = .82; s.hz.set(.05); s.hz.to = .05; s.glow.set(0); s.glow.to = 1.2; s.lean.set(-.12); this.kp = [x, y + .06]; const at = (t, f) => setTimeout(() => this.on && f(), t);
      at(520, () => { s.hz.to = -.012; s.hx.v += .6; s.key.to = .9; s.dark.to = .45; }); at(1150, () => { s.zoom.to = 1; this.focus = 0; s.dark.to = 0; s.lean.to = .10; s.gust.v += 8; s.arm.v += 7; }); at(1900, () => { s.lean.to = 0; s.key.to = 0; s.glow.to = 0; s.hz.to = 0; }); return new Promise(r => setTimeout(r, 2500));
    }
    draw(m, atk, cut, fade) {
      const gl = this.gl, u = this.u, s = this.s, c = this.cfg, B = this.box, S = (n, ...v) => gl[`uniform${v.length}f`](u(n), ...v), hf = B.fh * (atk ? this.atkH : 1), wf = hf / m.A, top = this.y0 + (atk ? -.03 * B.fh : 0), t = this.t;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); const P = this.P; for (const [n, k, o] of [['uv', 2, 0], ['w', 4, 8], ['b', 4, 24]]) { const l = gl.getAttribLocation(P, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 40, o); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.img); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.map);
      /* 그림의 가로를 1로 본다 */
      S('asp', 1, m.A); S('low', ...(c.low || [.60, .80])); S('amb', ...(this.amb || [1, 1, 1, 0])); /* 가까이 볼 때는 얼굴을 화면 가운데로 데려온다 */
      const F = this.fz || 0, dx = F * (B.W / 2 - (B.left + (s.cx.x - .5) * wf)), dy = F * (B.H * .43 - (top - B.H * .03 + s.cy.x * hf)); S('view', dx / this.vw * 2, 1 - (top + dy) / this.vh * 2, wf / this.vw * 2, wf / this.vh * 2); S('R', c.head[0], c.head[1], 0, 0); S('foot', c.foot);
      const g = s.gust.x, sl = 1 / (1 + (this.eased || 0) * .05); S('t', t); S('D', c.depth || C.depth); S('cloth', c.cloth); S('wind', c.wind); S('gust', clamp(g, -2.2, 2.2)); S('breath', (Math.sin(t * 1.05 * sl) * .5 + .5) * (1 + .35 * this.anger)); S('lean', s.lean.x); S('sag', s.sag.x); S('yaw', clamp(s.yaw.x + Math.sin(t * .31) * .07 + Math.sin(t * .17 + 1) * .04 + (this.cam || 0), -.34, .34)); S('pitch', clamp(s.pitch.x + Math.sin(t * .23) * .02, -.2, .2));
      S('head', s.hx.x * c.head[3] * 2 + Math.sin(t * .52) * c.head[3] * .55 + Math.sin(t * .29 + 2) * c.head[3] * .4, s.hy.x * .05 + this.lookx * .022, clamp(s.hz.x, -.06, .08) + Math.sin(t * .37) * .004);
      const arm = i => { const a = c.arms[i]; return !atk && a ? [a[0], a[1], (Math.sin(t * .62 + i * 1.7) * .35 + clamp(s.arm.x, -1.5, 1.8) * .75) * a[5], .10 * clamp(s.arm.x, 0, 1.5) + .02 * Math.sin(t * .8 + i)] : [0, 0, 0, 0]; }, hang = i => { const a = c.hang[i]; return !atk && a ? [a[0], a[1], Math.sin(t * 1.35 + i) * .055 + clamp(g, -2, 2) * .10, 0] : [0, 0, 0, 0]; };
      S('arm0', ...arm(0)); S('arm1', ...arm(1)); S('hang0', ...hang(0)); S('hang1', ...hang(1));
      S('cam', (s.cx.x - .5) * F, (s.cy.x - .45) * m.A * F, clamp(s.cz.x, -.4, .5) + (atk ? .10 * ss(0, 1, 1 - cut) : 0)); S('zoom', s.zoom.x);
      const [gs, ga] = c.glow, lamp = Math.sin(t * gs) * .5 + Math.sin(t * gs * 2.7 + 1) * .2; S('glow', (lamp * .5 + .25) * ga * (1 - .06 * (this.eased || 0)) + s.glow.x * 1.1); S('dark', Math.max(s.dark.x, this.shade || 0)); S('flash', this.flash); S('heat', clamp(s.heat.x + this.anger * .15)); S('key', this.kp[0], this.kp[1], Math.max(0, s.key.x)); S('tint', ...this.tint); S('px', 1 / this.cv.width, 1 / this.cv.height); S('cut', cut); S('fade', fade); S('ash', this.ash);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    }
    tick(now) {
      if (!this.on) return; this.raf = requestAnimationFrame(n => this.tick(n)); const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016); this.last = now; const b = this.fig.parentElement; if (!b?.clientWidth) return; if (!this.box || b.clientWidth !== this.box.W || b.clientHeight !== this.box.H || this.fig.clientHeight !== this.box.fh || this.fig.offsetTop !== this.box.top) this.fit(); if (!this.box) return;
      this.t += dt * (1 + this.anger * .5); for (const k in this.s) this.s[k].step(dt); this.lookx = (this.lookx || 0) + (this.look - (this.lookx || 0)) * Math.min(1, dt * 2.4); this.mix += (this.mixTo - this.mix) * Math.min(1, dt * (this.mixTo ? 13 : 6)); this.flash *= Math.pow(.004, dt); this.fz = (this.fz ?? 0) + ((this.focus || 0) - (this.fz ?? 0)) * (this.focus ? 1 : Math.min(1, dt * 2.6)); if (this.ash < this.ashTo) this.ash = Math.min(1, this.ash + dt * (this.ashV || .4));
      this.pace(now); this.paint();
    }
    /* 느린 기기: 먼저 그림을 거칠게, 그래도 느리면 멈춘 그림으로 돌아간다 */
    pace(now) { this.n = (this.n || 0) + 1; this.p0 ??= now; if (this.n < 50) return; const ms = (now - this.p0) / this.n; this.n = 0; this.p0 = now; if (ms > 90 && this.low) { this.slow = true; return this.stop(); } if (ms > 45 && !this.low) { this.low = .6; this.fit(); }  /* 바로 맞춰야 빈 장면이 끼지 않는다 */ }
    paint() {
      const gl = this.gl, k = this.mix; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!this.box || this.ash >= 1) return;
      if (k < .985) this.draw(this.idle, false, ss(.35, 1, k), 1); if (k > .015 && this.atk) this.draw(this.atk, true, 1 - ss(0, .65, k), 1);
    }
  }
  /* 길에서 만난 귀신: 발을 땅(ground)에 두고 키(tall)를 맞춰 세운다. 값은 화면 높이의 비율 */
  const G = window.HY_GHOST_RIG, HERE = document.currentScript?.src || location.href, A0 = 1504 / 704;
  /* 배경 그림의 가운데 띠에서 그곳의 색을 얻는다 */
  const seen = {};
  BossRig.ghost = {
    async light(u) { return seen[u] ||= await load(u).then(i => { const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, i.height * .2, i.width, i.height * .55, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data, s = [0, 0, 0]; for (let j = 0; j < d.length; j += 4) for (let q = 0; q < 3; q++) s[q] += d[j + q] / 255 / 144; return [...s, 1]; }).catch(() => [.5, .56, .72, 1]); },
    has: id => !!G?.at[id], cut: id => new URL(`../assets/cards-v99/g/${id.toUpperCase()}`, HERE).href, img: id => new URL(`../assets/cards-v99/${id.toUpperCase()}.webp`, HERE).href,
    place(id, W, H, ground = .70, tall = .58, x = .5) { const [, , l, r, t, b] = G.at[id], z = G.size[id] || 1; let h = H * tall * z / (b - t); h = Math.min(h, W * 1.12 * z / (r - l) * A0); const w = h / A0; return { height: h, width: w, top: H * ground - b * h + (b > .93 ? h * .06 : 0), left: W * x - (l + r) / 2 * w }; },
    cfg(id) { const [hx, hy, , , t, b] = G.at[id]; return { cut: this.cut(id), depth: G.depth, head: [hx, hy, .20, .05], arms: [], hang: [], cloth: G.cloth, wind: G.wind, glow: G.glow, foot: b, close: [hx, hy, 1.7], low: b > .90 ? [b - .16, b - .02] : [b, b + .06] }; }
  };
  window.HYBossRig = BossRig;
})();
