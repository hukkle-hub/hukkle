/* 지도·가방 장면. 배치와 순서만 여기 있고, 그림·대사·지역 위치·시간은 assets/ui/scenes.js 에서 바꾼다.
   지도에서 지역을 누르면 배경 그림 위에 인물 그림을 겹쳐 세우고 대화로 이어 간다. */
(() => {
  const cfg = () => window.HY_SCENES || {};
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (id, html) => {
    let el = document.getElementById(id);
    if (!el) { el = document.createElement('div'); el.id = id; document.getElementById('game').append(el); }
    el.innerHTML = html; return el;
  };
  let run = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stop = () => { run++; timers.forEach(clearTimeout); timers = []; };
  const seen = () => { try { return sessionStorage.getItem('hy-map-intro') === '1'; } catch { return false; } };
  const markSeen = () => { try { sessionStorage.setItem('hy-map-intro', '1'); } catch {} };
  const lockedFor = id => !window.hyState.tutorialComplete && id !== 'yeojaman' && id !== 'goheung';

  function closeMapScene() { stop(); document.getElementById('mapSceneLayer')?.classList.remove('open'); }

  function openMapScene(target) {
    const S = cfg().mapScene; if (!S) return;
    stop();
    const [w, h] = S.mapRatio;
    const F = S.figure, api = window.hyMapApi;
    const layer = make('mapSceneLayer', `
      <div class="mj-intro">${S.shots.map(s => `<div class="mj-shot" style="background-image:url('${s.art}');background-position:${s.focus};transform-origin:${s.focus}"><p>${s.text}</p></div>`).join('')}</div>
      <div class="mj-board" style="--map:url('${S.map}')">
        <div class="mj-map" style="aspect-ratio:${w}/${h}"><img class="mj-paper" src="${S.map}" alt="고흥 탐험 지도">
          ${Object.entries(S.places).map(([id, p]) => `${p.label.some(Boolean) ? `<i class="mj-dot" style="left:${p.at[0]}%;top:${p.at[1]}%"></i>` : ''}<button class="mj-place${lockedFor(id) ? ' locked' : ''}" data-region="${id}" style="left:${p.at[0] + p.label[0]}%;top:${p.at[1] + p.label[1]}%">${api.regions[id].name}</button>`).join('')}
          <svg class="mj-brush" viewBox="0 0 96 72" style="color:${S.brush}" aria-hidden="true"><path d="M18,20 C38,2 86,6 90,34 C92,62 50,72 24,62 C0,52 4,22 30,12 C50,4 70,6 80,14"/></svg>
        </div>
        ${window.hyState.tutorialComplete ? `<button class="mj-hunt">${S.words.huntAll}</button>` : ''}<p class="mj-hint">${S.hint}</p><small class="mj-credit">${S.credit}</small>
      </div>
      <div class="mj-scene">
        <div class="mj-bg"></div><div class="mj-view"><i></i><i></i></div>
        <div class="mj-figure" style="height:${F.height}%;aspect-ratio:${F.ratio.join('/')}"><div>${Object.entries(F.faces).map(([k, src]) => `<img data-face="${k}" src="${src}" alt="">`).join('')}</div></div>
        <div class="mj-shade"></div>
        <div class="mj-where"><b></b><small></small></div>
        <p class="mj-sign"></p><div class="mj-choices"></div>
        <section class="mj-talk"><b>${F.name}</b><p aria-live="polite"></p><i>▼</i></section>
      </div>
      <button class="mj-back" aria-label="뒤로">‹</button><button class="mj-detail">자세한 지도</button><button class="mj-skip">건너뛰기</button>`);
    layer.className = 'open';
    const q = s => layer.querySelector(s);
    const mode = m => { layer.classList.remove('intro', 'board', 'scene'); layer.classList.add(m); };

    const face = f => layer.querySelectorAll('.mj-figure img').forEach(i => i.classList.toggle('on', i.dataset.face === f));
    // 한 글자씩 말하고, 대화창을 누르면 바로 다 보여 준다. 다 말하면 then 을 부른다.
    const say = (text, then) => {
      const p = q('.mj-talk p'), talk = q('.mj-talk'), token = run; let i = 0, ended = false;
      talk.classList.remove('end'); q('.mj-choices').innerHTML = ''; p.textContent = '';
      const end = () => { if (ended || token !== run) return; ended = true; p.textContent = text; talk.classList.add('end'); talk.onclick = null; then?.(); };
      talk.onclick = end;
      if (still()) return end();
      const step = () => { if (ended || token !== run) return; p.textContent = text.slice(0, ++i); if (i >= text.length) end(); else later(step, S.typeMs); };
      step();
    };
    const choose = list => {
      const box = q('.mj-choices'); box.innerHTML = '';
      list.forEach(([label, fn], n) => { const b = document.createElement('button'); b.textContent = label; b.style.animationDelay = n * 80 + 'ms'; b.onclick = () => { box.innerHTML = ''; fn(); }; box.append(b); });
    };

    const board = () => {
      stop(); markSeen(); mode('board');
      q('.mj-brush').classList.remove('go');
      layer.querySelectorAll('.mj-place').forEach(b => b.classList.toggle('selected', b.dataset.region === window.hyState.selectedRegion));
    };

    /* 둘러보기: 보스전 없이 장소를 하나씩 걸으며 기록한다. 내용은 scenes.js 의 walk 에 있다. */
    const walked = id => { const st = window.hyState; st.walks = st.walks || {}; return st.walks[id] = Array.isArray(st.walks[id]) ? st.walks[id] : []; };
    const gain = list => { const st = window.hyState; st.itemQty = st.itemQty || {}; for (const [item, n] of Object.entries(list || {})) st.itemQty[item] = Number(st.itemQty[item] || 0) + n; };
    const recordNote = id => { const r = api.record(id); q('.mj-where small').textContent = r === '—' ? api.regions[id].state : '지역 기록 ' + r; };
    /* 구경: 장소마다 그림을 크게 펼친다. 좌우로 끌면 둘러볼 수 있고, 그림을 누르면 글이 잠깐 비켜선다 */
    let layerNo = 0, showing = '', px = 50, drag = null;
    const look = v => { px = Math.max(0, Math.min(100, v)); layer.querySelectorAll('.mj-view i.on').forEach(i => { i.style.backgroundPosition = `${px}% 50%`; }); };
    const view = (src, x = 50) => {
      const box = q('.mj-view'), L = box.children; if (!src) { showing = ''; box.classList.remove('on'); [...L].forEach(i => i.classList.remove('on')); q('.mj-figure').classList.remove('aside', 'away'); q('.mj-sign').className = 'mj-sign'; layer.classList.remove('gaze'); return; }
      if (showing === src) return; showing = src; const e = L[layerNo ^= 1], o = L[layerNo ^ 1]; e.style.backgroundImage = `url('${src}')`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); o.classList.remove('on'); box.classList.add('on'); look(x);
    };
    const gaze = (title, then) => { /* 먼저 그림만 보여 준다. 누르면 이야기로 넘어간다 */
      const sign = q('.mj-sign'), token = run; let gone = false; layer.classList.add('gaze'); sign.textContent = title; sign.className = 'mj-sign'; void sign.offsetWidth; sign.classList.add('on');
      const go = () => { if (gone || token !== run) return; gone = true; q('.mj-view').onclick = null; layer.classList.remove('gaze'); sign.classList.remove('on'); then(); }; q('.mj-view').onclick = () => { if (!moved) go(); }; later(go, still() ? 0 : 3200);
    };
    let moved = false; const V = q('.mj-view'); V.onpointerdown = e => { drag = [e.clientX, px]; moved = false; V.setPointerCapture?.(e.pointerId); }; V.onpointermove = e => { if (!drag) return; const d = e.clientX - drag[0]; if (Math.abs(d) > 6) moved = true; look(drag[1] - d / V.clientWidth * 130); }; V.onpointerup = V.onpointercancel = () => { drag = null; };
    const tell = ([mood, line], then) => { face(mood); say(line, then); };
    const walk = id => {
      const P = S.places[id], K = P.walk, W = S.words, bg = q('.mj-bg');
      bg.style.backgroundPosition = P.focus; bg.style.backgroundSize = ''; view();
      tell(K.ask, () => choose([...K.spots.map((s, n) => [s.name + (walked(id).includes(n) ? ` · ${W.seen}` : ''), () => spot(id, n)]), [W.back, board]]));
    };
    const spot = (id, n) => {
      const P = S.places[id], K = P.walk, s = K.spots[n], W = S.words, bg = q('.mj-bg');
      const pic = k => s.pics?.[k] && view(s.pics[k], s.pan?.[k] ?? 50), fig = q('.mj-figure');
      if (!s.pics) { bg.style.backgroundPosition = s.focus; bg.style.backgroundSize = 'auto 128%'; }
      const line = i => { pic(s.lines[i][2]); tell(s.lines[i], () => i + 1 < s.lines.length ? choose([[W.next, () => line(i + 1)]]) : choose(s.choices.map(([label, mood, text, k]) => [label, () => { pic(k); tell([mood, text], leave); }]))); };
      const leave = () => {
        const seenSpots = walked(id), first = !seenSpots.includes(n);
        if (first) { seenSpots.push(n); gain(K.each); const all = seenSpots.length === K.spots.length; if (all) gain(K.all); window.hySave(); window.hyRenderInv?.(); recordNote(id); window.hyToast?.(`${s.name} 기록${K.each ? ' · 재료를 얻었습니다' : '을 남겼습니다'}`); if (all) return choose([[W.next, () => tell(K.finish, () => choose([[W.back, board]]))]]); }
        choose([[W.more, () => walk(id)], [W.back, board]]);
      };
      if (!s.pics) return line(0);
      q('.mj-choices').innerHTML = ''; q('.mj-talk p').textContent = ''; q('.mj-talk').classList.remove('end'); q('.mj-talk').onclick = null; fig.classList.add('away'); pic('wide');
      gaze(s.name, () => { fig.classList.remove('away'); fig.classList.add('aside'); line(0); });
    };

    /* 연습: 귀신도 보상도 없이 다섯 가지 손짓을 익힌다. 화면은 admin/encounter-v96.js 의 practice */
    const practice = id => { const P = S.places[id].practice, st = window.hyState; tell(P.ask, async () => {
      const token = run; if (!window.HYEncounter?.practice) return choose([[S.words.back, board]]);
      if (window.HYSfx) window.HYSfx.on = st.sound !== false;
      const r = await window.HYEncounter.practice({ bg: new URL(P.bg, location.href).href, best: st.ritePractice || 0 }); if (token !== run) return;
      st.ritePractice = Math.max(Number(st.ritePractice || 0), r.best || 0); window.hySave(); tell(P.done, () => choose([[S.words.more, () => visit(id)], [S.words.back, board]])); }); };

    /* 귀신 찾기: 이야기 없이 바로 겨루러 간다. 첫 이야기를 마치면 열린다 */
    const hunt = id => window.hyState.tutorialComplete && window.hyStartHunt ? [[S.words.hunt, () => { closeMapScene(); window.hyStartHunt(id); }]] : [];
    const visit = id => {
      const P = S.places[id], locked = lockedFor(id) && P.locked, record = api.record(id);
      const [mood, line] = locked ? P.locked : (record === '100%' && P.done) || P.open;
      const bg = q('.mj-bg'), fig = q('.mj-figure'); view(); Object.values(P.walk?.spots || []).forEach(x => Object.values(x.pics || {}).forEach(u => { new Image().src = u; }));
      bg.style.backgroundImage = `url('${P.bg}')`; bg.style.backgroundPosition = P.focus; bg.style.backgroundSize = '';
      fig.style.left = P.stand + '%'; fig.style.filter = P.light;
      q('.mj-where b').textContent = api.regions[id].name;
      q('.mj-where small').textContent = record === '—' ? api.regions[id].state : '지역 기록 ' + record;
      q('.mj-talk p').textContent = ''; q('.mj-talk').classList.remove('end'); q('.mj-choices').innerHTML = '';
      face(mood); mode('scene');
      const W = S.words, depart = document.getElementById('mapDepart');
      const go = () => {
        face('happy'); fig.classList.remove('hop'); void fig.offsetWidth; fig.classList.add('hop');
        say(P.yes, () => later(() => { api.select(id); closeMapScene(); depart.click(); }, still() ? 0 : 700));
      };
      later(() => say(line, () => choose(
        locked ? [[W.first, () => pick('yeojaman')], [W.back, board]]
          : P.yes ? [[W.go, go], ...hunt(id), [W.party, () => { closeMapScene(); window.hyRoute('party'); }], [W.other, board]]
          : P.walk ? [[P.walk.go, () => walk(id)], ...(id === 'goheung' ? hunt(id) : []), ...(P.practice ? [[P.practice.go, () => practice(id)]] : []), ...(id === 'goheung' ? [[W.bag, () => { closeMapScene(); window.hyRoute('inventory'); openBagScene(); }]] : []), [W.other, board]]
          : [[W.back, board]])), still() ? 0 : 450);
    };

    const pick = id => {
      stop(); mode('board');
      window.hyState.selectedRegion = id; window.hySave(); api.select(id);
      const P = S.places[id], brush = q('.mj-brush');
      layer.querySelectorAll('.mj-place').forEach(b => b.classList.toggle('selected', b.dataset.region === id));
      brush.style.left = P.at[0] + P.label[0] + '%'; brush.style.top = P.at[1] + P.label[1] + '%';
      brush.classList.remove('go'); void brush.getBoundingClientRect(); brush.classList.add('go');
      later(() => visit(id), still() ? 0 : 750);
    };

    layer.querySelectorAll('.mj-place').forEach(b => b.onclick = () => pick(b.dataset.region));
    q('.mj-back').onclick = () => { if (layer.classList.contains('scene')) { view(); return board(); } closeMapScene(); window.hyRoute('home'); };
    q('.mj-detail').onclick = () => closeMapScene();
    if (q('.mj-hunt')) q('.mj-hunt').onclick = () => { closeMapScene(); window.hyStartHunt('any'); };
    q('.mj-skip').onclick = board;
    q('.mj-intro').onclick = board;
    Object.values(S.places).forEach(p => { new Image().src = p.bg; });

    if (typeof target === 'string' && S.places[target]) return pick(target);
    if (still() || (S.replay === 'session' && seen())) return board();
    layer.classList.add('intro');
    const shots = [...layer.querySelectorAll('.mj-shot')];
    const token = run;
    shots.forEach((s, i) => later(() => { if (token !== run) return; shots.forEach((o, n) => o.classList.toggle('on', n === i)); }, i * S.shotMs));
    later(board, shots.length * S.shotMs);
  }

  function openBagScene() {
    const S = cfg().bagScene; if (!S || still()) return;
    const layer = make('bagSceneLayer', `<div class="bag-art" style="background-image:url('${S.art}');background-position:${S.focus};transform-origin:${S.focus}"></div><p>${S.text}</p>`);
    layer.className = 'open';
    let done = false;
    const end = () => { if (done) return; done = true; layer.classList.add('out'); setTimeout(() => { layer.className = ''; layer.innerHTML = ''; }, 320); };
    layer.onclick = end; setTimeout(end, S.ms);
  }

  // 단추의 원래 동작(화면 이동)이 끝난 뒤, 도착한 화면에 맞는 장면을 연다.
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.nav button[data-route], .home-hit[data-screen], .home-action');
    if (!b) return;
    const to = document.querySelector('.screen.active')?.dataset.screen;
    const want = b.dataset.route || b.dataset.screen;
    if (to === 'map' && want === 'map') openMapScene();
    if (to === 'inventory' && want === 'inventory') openBagScene();
  });
  window.hyMapScene = { open: openMapScene, close: closeMapScene };

  addEventListener('load', () => {
    const c = cfg(); if (!c.mapScene) return;
    [c.bagScene?.art, c.mapScene.map, ...Object.values(c.mapScene.figure.faces), ...c.mapScene.shots.map(s => s.art)].filter(Boolean).forEach(src => { new Image().src = src; });
  });
})();
