/* 누른 자리에 물결을 띄우고, 지원하는 기기에서는 아주 짧게 진동한다. 단추 동작은 건드리지 않는다. */
addEventListener('pointerdown', e => {
  const b = e.target.closest?.('button, label.u-btn, [role="button"]');
  if (!b || b.disabled) return;
  const r = document.createElement('span');
  r.className = 'hy-ripple';
  r.setAttribute('aria-hidden', 'true');
  r.style.left = e.clientX + 'px';
  r.style.top = e.clientY + 'px';
  document.body.append(r);
  setTimeout(() => r.remove(), 480);
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);
}, { passive: true, capture: true });
