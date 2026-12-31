/* 두루마리 카드: 1~6성은 족자에 걸린 그림이고, 7성이 되면 그림 밖으로 나온다(그때는 cards-v99 그림).
   바꿔 끼울 것은 HY_SCROLL 에만 있다. 격은 족자 꾸밈(1~5), 속성은 비단 색(hall·water·dark). 족자를 바꾸려면 assets/scroll/격-속성.webp 를 갈면 된다. */
window.HY_SCROLL = {
  cards: '*',                                          // 두루마리 그림이 있는 카드. 일부만 쓰려면 'c001 c002' 처럼 적는다
  pic: (id, small) => `assets/cards-scroll/${small ? 's/' : ''}${id.toUpperCase()}.webp`,
  mount: (g, e, small) => `assets/scroll/${small ? 's/' : ''}${g}-${e}.webp`,
  cut: id => `assets/cards-v99/m/${id.toUpperCase()}.webp`, // 현현 때 인물만 걸어 나오게 하는 윤곽
  half: (g, e) => `assets/scroll/h/${g}-${e}.webp`,        // 전투 손패의 반쯤 펼친 두루마리
  paper: g => `assets/scroll/paper${g === 5 ? '-dark' : ''}.webp`,
  grade: { 잡귀: 1, 하위신: 2, 신령: 3, 상위신: 4, 대신: 5 }, el: { 당: 'hall', 물: 'water', 저승: 'dark' }, seal: { 당: '堂', 물: '水', 저승: '冥' },
  size: { 1: [1618, 165, 1531], 2: [1600, 147, 1513], 3: [1600, 147, 1513], 4: [1600, 147, 1513], 5: [1654, 183, 1567] }, // 전체 높이, 그림칸 위, 아래 축이 시작하는 곳 (폭 1032)
  at: { c101: 0, c012: 0, c117: .2 }          // 그림을 위(0)~아래(1) 어디에 맞출지. 적지 않으면 .12
};
(() => {
  'use strict';
  const S = window.HY_SCROLL, W = 1032, PX = 173, PW = 686, PH = 1300, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const g = c => S.grade[c.grade] || 1, e = c => S.el[c.faction] || 'hall', has = c => !!c && (S.cards === '*' || S.cards.split(' ').includes(c.id));
  function html(c, small) {
    const [H, y] = S.size[g(c)], pc = (a, b) => (a / b * 100).toFixed(3) + '%', name = c.name.replace(/\(.*?\)|\s/g, '');
    return `<div class="sc${small ? ' sm' : ''}" data-sc="${c.id}" style="aspect-ratio:${W}/${H}"><img class="sc-pic" src="${S.pic(c.id, small)}" alt="${c.name}" style="left:${pc(PX - 3, W)};top:${pc(y - 3, H)};width:${pc(PW + 6, W)};height:${pc(PH + 6, H)};object-position:50% ${(S.at[c.id] ?? .12) * 100}%"><img class="sc-mount" src="${S.mount(g(c), e(c), small)}" alt="">${small ? '' : `<div class="sc-tag g${g(c)}" style="top:${pc(y + 26, H)}"><b>${name}</b><i>${S.seal[c.faction] || '興'}</i></div>`}</div>`;
  }
  const load = src => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src; });
  async function compose(c, blank) {
    const [H, y] = S.size[g(c)], k = .75, cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k; const x = cv.getContext('2d'); x.scale(k, k);
    const [p, m] = await Promise.all([load(blank ? S.paper(g(c)) : S.pic(c.id)), load(S.mount(g(c), e(c)))]), pw = PW + 6, ph = PH + 6, s = Math.max(pw / p.width, ph / p.height), sw = pw / s, sh = ph / s;
    x.drawImage(p, (p.width - sw) / 2, (p.height - sh) * (S.at[c.id] ?? .12), sw, sh, PX - 3, y - 3, pw, ph); x.drawImage(m, 0, 0, W, H); return cv;
  }
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float u,b,d,f,t,H,PY,RY,T0;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){
    vec2 q=v;float rr=(1.-RY)*.5,rc=RY+rr*.92,y=mix(T0+rr*2.,rc,u),R=rr*mix(2.05,1.,smoothstep(0.,1.,u)),x0=.104,x1=.896;vec4 c;
    bool cloth=q.x>x0&&q.x<x1;float s=(q.y-y)/R;
    if(u>=.999){c=texture2D(A,q);}
    else if(abs(s)<1.&&cloth){ /* 말린 부분: 뒤쪽 종이가 원통으로 보인다 */
      float cy=sqrt(1.-s*s);float w=fb(vec2(q.x*26.,(q.y-y*2.4)*70.));vec3 bk=vec3(.80,.71,.55)*(.86+.2*w);float ed=smoothstep(.0,.012,min(q.x-x0,x1-q.x));bk*=mix(.62,1.,ed);
      vec4 rt=texture2D(A,vec2(q.x,rc+s*rr));bk=mix(bk,rt.rgb,smoothstep(.9,1.,u));float sh=.34+.72*cy+.22*pow(max(0.,1.-abs(s+.34)*2.6),2.);c=vec4(bk*mix(sh,1.,smoothstep(.95,1.,u)),1.);}
    else if(q.y>y-R*1.1&&!cloth){c=texture2D(A,vec2(q.x,rc+(q.y-y)));if(abs(q.y-y)>rr*1.1)c=vec4(0.);if(q.y<RY-.02&&(q.x>.09&&q.x<.91))c=vec4(0.);}
    else if(q.y<y){c=texture2D(A,q);float k=smoothstep(.09,0.,y-R-q.y);c.rgb*=1.-.5*k*k;}
    else c=vec4(0.);
    float asp=H;
    vec2 pq=vec2((q.x-.168)/.664,(q.y-PY)/(1.26/asp));bool pic=pq.x>0.&&pq.x<1.&&pq.y>0.&&pq.y<1.;
    if(d>0.&&pic){ /* 먹이 번지며 그림이 빈다 */
      float z=fb(vec2(q.x*7.,q.y*asp*7.)+3.);float k=length((pq-vec2(.5,.42))*vec2(.75,1.))*.95+z*.75-.28;float a=d*1.45;float m=smoothstep(a,a-.1,k);vec4 e2=texture2D(B,q);float ln=smoothstep(.13,0.,abs(k-a+.02));c.rgb=mix(c.rgb,e2.rgb,m);c.rgb=mix(c.rgb,vec3(.05,.045,.06),ln*.86*(1.-smoothstep(.9,1.,d)));}
    if(f>0.&&c.a>0.){ /* 색이 스며든다 */
      float z=fb(vec2(q.x*5.,q.y*5.*asp));float fr=1.12-f*1.35;float k=q.y+z*.12-.06;float on=smoothstep(fr-.02,fr+.12,k);float g=dot(c.rgb,vec3(.3,.59,.11));vec3 hi=clamp(mix(vec3(g),c.rgb,1.22)*1.05,0.,1.);float end=1.-smoothstep(.82,1.,f);c.rgb=mix(c.rgb,hi,on*end);float ln=exp(-abs(k-fr)*26.);c.rgb+=vec3(1.,.74,.32)*ln*.75*end*(.4+.8*g);}
    if(b>0.&&c.a>0.){ /* 가장자리부터 탄다 */
      float ex=min(q.x-x0,x1-q.x)/.4,ey=min(q.y-.02,1.-q.y)*asp/.4;float z=fb(vec2(q.x*6.,q.y*asp*6.)+vec2(0.,t*.02)),z2=fb(vec2(q.x*24.,q.y*asp*24.));float k=min(ex,ey*.9)*.8+z*.62+z2*.12-.3;float a=b*1.05-.12;
      float gone=smoothstep(a-.012,a-.03,k);float ch=smoothstep(a+.17,a+.0,k);c.rgb*=mix(1.,.10,ch*ch);float em=smoothstep(.034,0.,abs(k-a));float fl=.7+.5*n(vec2(q.x*40.,q.y*60.-t*5.));c.rgb+=(vec3(1.,.36,.06)*em*1.9+vec3(1.,.8,.4)*pow(em,4.)*1.2)*fl;c.rgb+=vec3(.55,.13,.02)*smoothstep(.12,0.,abs(k-a-.03))*.5*fl;c*=1.-gone;}
    gl_FragColor=vec4(c.rgb*c.a,c.a);
  }`;
  /* 움직이는 동안만 캔버스를 얹고, 끝나면 그림으로 돌아간다 */
  class Stage {
    constructor(el, c) { this.el = el; this.c = c; this.v = { u: 1, b: 0, d: 0, f: 0 }; }
    async ready() {
      if (this.gl) return true; const cv = this.cv = document.createElement('canvas'); cv.className = 'sc-gl'; const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return false;
      const [A, B] = await Promise.all([compose(this.c), compose(this.c, true)]).catch(() => []); if (!A || this.dead) return false; cv.width = A.width; cv.height = A.height;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      [A, B].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
      this.U = n => gl.getUniformLocation(P, n); const [H, y, r] = S.size[g(this.c)]; gl.uniform1i(this.U('A'), 0); gl.uniform1i(this.U('B'), 1); gl.uniform1f(this.U('H'), H / W); gl.uniform1f(this.U('PY'), y / H); gl.uniform1f(this.U('RY'), r / H); gl.uniform1f(this.U('T0'), 40 / H); gl.viewport(0, 0, cv.width, cv.height); this.gl = gl; return true;
    }
    draw(t) { if (!this.gl) return; for (const k in this.v) this.gl.uniform1f(this.U(k), this.v[k]); this.gl.uniform1f(this.U('t'), t); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
    show() { if (!this.cv.isConnected) this.el.append(this.cv); this.el.classList.add('live'); }
    hide() { this.cv?.remove(); this.el.classList.remove('live'); }
    async run(key, from, to, ms, ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2) {
      if (still() || !await this.ready() || !this.gl) { this.v[key] = to; return; } this.v[key] = from; this.draw(0); this.show(); const t0 = performance.now();
      await new Promise(r => { const step = now => { const k = clamp((now - t0) / ms); this.v[key] = from + (to - from) * ease(k); if (!this.el.isConnected || !this.gl) return r(); this.draw((now - t0) / 1000); k < 1 ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
    }
    end() { const v = this.v; if (v.u === 1 && !v.b && !v.d) { v.f = 0; this.hide(); } }
    free() { this.dead = true; this.hide(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.gl = null; }
  }
  const out = k => 1 - (1 - k) ** 3; let cur = null;
  /* 한 번에 한 장만 움직인다. 같은 카드면 화면이 다시 그려져도 이어 쓴다 */
  function stage(el, c) { if (cur?.c.id !== c.id) { cur?.free(); cur = new Stage(el, c); } cur.el = el; return cur; }
  async function prep(s, el) { el.classList.add('wait'); const ok = !still() && await s.ready(); el.classList.remove('wait'); return ok && el.isConnected && cur === s; }
  window.HYScroll = {
    has, html, stage, hand: c => has(c) ? { pic: new URL(S.pic(c.id), document.baseURI).href, half: new URL(S.half(g(c), e(c)), document.baseURI).href, mount: new URL(S.mount(g(c), e(c)), document.baseURI).href } : null, free() { cur?.free(); cur = null; },
    async open(el, c) { const s = stage(el, c); if (!await prep(s, el)) return; s.v = { u: 0, b: 0, d: 0, f: 0 }; await s.run('u', 0, 1, 1150, k => 1 - (1 - k) ** 2.6); if (cur === s) s.end(); },
    async roll(el, c) { const s = stage(el, c); if (!await prep(s, el)) return; await s.run('u', 1, 0, 430, k => k * k * (3 - 2 * k)); },
    /* 색이 한 겹 더 스민다 */
    async soak(el, c, ms = 1150) { const s = stage(el, c); if (!await prep(s, el)) return; await s.run('f', 0, 1, ms, k => k); if (cur === s) s.end(); },
    /* 가장자리부터 타들어 가다가 불길이 잡힌다. deep 까지 타고, mid 가 끝나면 새로 배접한 듯 되돌아온다 */
    async burn(el, c, deep = .4, mid) { const s = stage(el, c); if (!await prep(s, el)) return mid?.(); await s.run('b', 0, deep, 500 + deep * 2300, k => 1 - (1 - k) ** 1.7); mid?.(); await s.run('b', deep, 0, 520 + deep * 700, k => k * k * (3 - 2 * k)); if (cur === s) s.end(); },
    /* 먹이 번지며 그림이 빈다. 빈 족자를 남겨 둔다 */
    async drain(el, c, ms = 2100) { const s = stage(el, c); if (!await prep(s, el)) return; await s.run('d', 0, 1, ms, k => k); }
  };
})();
