/* 뒤로가기: 온 길을 그대로 되짚는다. 화면의 ‹ 단추와 휴대폰의 뒤로가기가 같은 길을 쓴다.
   화면이 바뀔 때마다 지금 자리를 길에 적고(자리 = 화면 + 그 위에 펼친 것), 돌아갈 때는 그 자리를 다시 편다.
   새 화면을 만들면 place() 에 이름을, show() 에 다시 펴는 법을 더하면 된다. */
(() => {
  'use strict';
  const el = id => document.getElementById(id), on = id => { const e = el(id); return !!e && e.classList.contains('open'); }, K = () => window.hyPlaceKit, S = () => window.hyState;
  const screen = () => document.querySelector('.screen.active')?.dataset.screen || 'title';
  let trail = [], depth = 0, skip = 0, moving = false, timer = 0, leaving = 0;

  function place() {
    const s = screen(); if (s === 'title') return { key: 'title', s };
    if (s === 'journey') { const h = K().journey(); return { key: 'journey', s, ...h }; }
    if (on('cardGrowLayer')) return { key: 'grow', s, over: 'grow', id: window.hyGrow.state().id };
    if (on('cardLoreLayer')) { const d = K().dossier; return { key: 'lore-' + (d.full ? 'full' : d.mode), s, over: 'lore', id: d.id, mode: d.mode, full: d.full, tab: d.tab, grade: d.grade, book: d.book }; }
    if (on('cardBookLayer')) return { key: 'book', s, over: 'book', grade: K().book.grade, top: el('cardBookLayer').querySelector('.bk-grid')?.scrollTop || 0 };
    if (on('cardGateLayer')) return { key: 'gate', s, over: 'gate' };
    if (s === 'map' && on('mapSceneLayer')) { const scene = el('mapSceneLayer').classList.contains('scene'); return scene ? { key: 'map-scene', s, over: 'scene', id: S().selectedRegion } : { key: 'map-board', s, over: 'board' }; }
    return { key: s, s, tab: s === 'cards' ? S().cardTab : undefined, top: document.querySelector('.screen.active .content')?.scrollTop || 0 };
  }

  function show(p) {
    window.hyGrow?.close(); el('cardLoreLayer')?.classList.remove('open'); el('cardGateLayer')?.classList.remove('open', 'leaving'); { const b = el('cardBookLayer'); if (b) b.className = ''; }
    if (screen() === 'journey' && p.s !== 'journey') K().leave();
    if (p.s === 'journey') return p.hunt ? window.hyStartHunt(p.hunt) : p.region ? K().start(p.region) : window.hyRoute('home', { direct: true });
    if (p.s === 'cards' && p.tab) S().cardTab = p.tab;
    window.hyRoute(p.s, { direct: true }); if (p.s === 'cards') window.hyRenderCards?.();
    const c = p.id && window.hyCards.find(c => c.id === p.id);
    if (p.over === 'gate') K().gate();
    else if (p.over === 'book') { K().openBook(p.grade); const g = el('cardBookLayer').querySelector('.bk-grid'); if (g) g.scrollTop = p.top; }
    else if (p.over === 'lore' || p.over === 'grow') { K().openLore(c, { grade: p.grade, book: p.book }); if (p.over === 'lore') { Object.assign(K().dossier, { mode: p.mode, full: p.full, tab: p.tab }); K().paintLore(); } }
    else if (p.over === 'scene') window.hyMapScene.open(p.id, true);
    else if (p.over === 'board') window.hyMapScene.open('', true);
    else if (p.s === 'map') window.hyMapScene?.close();
    if (!p.over && p.top) requestAnimationFrame(() => { const e = document.querySelector('.screen.active .content'); if (e) e.scrollTop = p.top; });
  }

  /* 지금 자리를 길에 적는다. 이미 지나온 자리면 거기까지 되짚은 것으로 본다 */
  function note(quiet) {
    if (moving) return; const p = place(); if (p.key === 'title') { trail = []; return; }
    if (p.key === 'home') trail = [p];
    else {
      if (!trail.length) trail = [{ key: 'home', s: 'home' }];
      const i = trail.findIndex(x => x.key === p.key); if (i >= 0) { trail = trail.slice(0, i); trail.push(p); } else trail.push(p);
    }
    if (quiet !== true) sync();
  }
  /* 브라우저의 뒤로가기 칸 수를 길의 길이에 맞춘다. 메인에도 한 칸을 두어, 한 번에 게임이 닫히지 않게 한다 */
  function sync() {
    const want = trail.length; if (depth < want) { while (depth < want) history.pushState({ hy: ++depth }, ''); } else if (depth > want) { const n = depth - want; depth = want; skip++; history.go(-n); }
  }
  /* 안쪽 화면(귀신 찾기·던전·전투)이 먼저 처리한다 */
  function inside() { try { return screen() === 'journey' && !!el('journeyFrame').contentWindow.hyBack?.(); } catch { return false; } }
  function step() {
    clearTimeout(timer); note(true); /* 방금 바뀐 화면을 아직 적지 못했으면 먼저 적는다 */
    if (el('modalLayer') && !el('modalLayer').classList.contains('hidden')) { el('modalLayer').classList.add('hidden'); return true; }
    if (el('utilityLayer') && !el('utilityLayer').classList.contains('hidden')) { K().closeUtil(); return true; }
    if (inside()) return true;
    if (trail.length < 2) return false;
    trail.pop(); const p = trail.at(-1); moving = true; try { show(p); } finally { setTimeout(() => { moving = false; note(); }, 60); } return true;
  }
  function go() { if (step()) return setTimeout(sync, 80); if (screen() !== 'home') window.hyRoute('home', { direct: true }); }

  addEventListener('popstate', e => {
    const n = Number(e.state?.hy || 0); if (skip) { skip--; depth = n; if (n < trail.length) sync(); return; }
    if (n > depth) { depth = n; return sync(); } depth = n; if (screen() === 'title') return;
    if (step()) { setTimeout(sync, 80); return; }
    /* 메인에서 한 번 더: 두 번째 누르면 브라우저가 게임을 나간다 */
    window.hyToast?.('한 번 더 누르면 게임을 나갑니다.'); clearTimeout(leaving); leaving = setTimeout(() => { if (screen() !== 'title') note(); }, 2500);
  });
  /* 새로 고친 뒤에도 남아 있는 칸 수를 이어받는다 */
  if (history.state?.hy > 0) depth = history.state.hy; else history.replaceState({ hy: 0 }, '');
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => note(), 50); };
  new MutationObserver(L => { if (L.some(m => m.target.classList.contains('screen') || /Layer$/.test(m.target.id))) soon(); }).observe(el('game'), { attributes: true, attributeFilter: ['class'], subtree: true });
  /* 각 화면 머리의 ‹ */
  document.addEventListener('click', e => { const b = e.target.closest?.('.topbar .back'); if (!b) return; e.preventDefault(); e.stopPropagation(); go(); }, true);
  document.querySelectorAll('.topbar .back').forEach(b => b.setAttribute('aria-label', '뒤로'));
  window.hyBackTrail = { go, note, view: () => ({ trail: trail.map(x => x.key), depth }), home: () => trail.find(x => x.s === 'map') };
  soon();
})();
