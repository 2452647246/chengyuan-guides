(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(hover: none), (pointer: coarse)');
  const hero = document.querySelector('#hero');
  const audio = document.querySelector('#bgm');
  const intro = document.querySelector('#intro');
  const spotlight = document.createElement('div');
  spotlight.className = 'hero-spotlight'; spotlight.setAttribute('aria-hidden', 'true');
  hero.prepend(spotlight);
  const cosmos = document.createElement('div');
  cosmos.className = 'hero-cosmos'; cosmos.setAttribute('aria-hidden', 'true');
  cosmos.innerHTML = '<canvas></canvas><span>STORIES THROUGH A WINDOW</span>';
  hero.querySelector('.hero-lower').after(cosmos);
  const wave = document.createElement('div');
  wave.className = 'voice-wave'; wave.setAttribute('aria-hidden', 'true');
  wave.innerHTML = '<span>VOICES<br>IN MOTION</span><canvas></canvas>';
  hero.querySelector('.hero-lower').after(wave);

  // Native, keyboard-accessible gallery; real photos stay readable without scripts.
  const figures = [...document.querySelectorAll('.gallery .gph')];
  const photoDialog = document.createElement('dialog');
  photoDialog.className = 'photo-dialog'; photoDialog.setAttribute('aria-label', '活动照片浏览');
  photoDialog.innerHTML = '<button class="photo-close" aria-label="关闭活动照片">×</button><img alt=""><div class="photo-controls"><button class="photo-prev" aria-label="上一张照片">←</button><p aria-live="polite"></p><button class="photo-next" aria-label="下一张照片">→</button></div>';
  document.body.appendChild(photoDialog);
  let photoIndex = 0, photoOpener;
  function displayPhoto(index) {
    photoIndex = (index + figures.length) % figures.length;
    const source = figures[photoIndex].querySelector('img');
    const target = photoDialog.querySelector('img'); target.src = source.src; target.alt = source.alt;
    photoDialog.querySelector('p').textContent = `${photoIndex + 1} / ${figures.length} · ${source.alt}`;
  }
  figures.forEach((figure, index) => {
    const button = document.createElement('button'); button.className = 'photo-open';
    button.setAttribute('aria-label', `放大照片：${figure.querySelector('img').alt}`);
    button.innerHTML = '<span>放大 ↗</span>'; figure.appendChild(button);
    button.addEventListener('click', () => {
      if (typeof photoDialog.showModal !== 'function') { window.open(figure.querySelector('img').src, '_blank', 'noopener'); return; }
      photoOpener = button; displayPhoto(index); photoDialog.showModal(); document.body.classList.add('photo-modal-open');
    });
  });
  photoDialog.querySelector('.photo-close').addEventListener('click', () => photoDialog.close());
  photoDialog.querySelector('.photo-prev').addEventListener('click', () => displayPhoto(photoIndex - 1));
  photoDialog.querySelector('.photo-next').addEventListener('click', () => displayPhoto(photoIndex + 1));
  photoDialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); displayPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1)); }
  });
  photoDialog.addEventListener('close', () => { document.body.classList.remove('photo-modal-open'); photoOpener?.focus({ preventScroll: true }); });

  // A grid reserves the larger face's height, so flipping never shifts the page.
  document.querySelectorAll('.mcard').forEach(card => {
    const name = card.querySelector('.nm').textContent;
    const front = document.createElement('div'); front.className = 'flip-front';
    front.appendChild(card.querySelector('.top'));
    const hint = document.createElement('p'); hint.className = 'flip-hint'; hint.textContent = 'Every voice matters.'; front.appendChild(hint);
    front.appendChild(card.querySelector('.en-tag'));
    const back = document.createElement('div'); back.className = 'flip-back'; back.inert = true; back.setAttribute('aria-hidden', 'true');
    back.appendChild(card.querySelector('.quote'));
    const sign = document.createElement('span'); sign.className = 'flip-sign'; sign.textContent = `— ${name} · 城院文化宣讲队`; back.appendChild(sign);
    const inner = document.createElement('div'); inner.className = 'flip-inner'; inner.append(front, back);
    const button = document.createElement('button'); button.className = 'flip-toggle'; button.textContent = `读读${name}的寄语 ↗`; button.setAttribute('aria-expanded', 'false');
    card.append(inner, button); card.classList.add('has-flip');
    button.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped'); button.setAttribute('aria-expanded', String(flipped));
      front.inert = flipped; front.setAttribute('aria-hidden', String(flipped)); back.inert = !flipped; back.setAttribute('aria-hidden', String(!flipped));
      button.textContent = flipped ? '返回名片 ↶' : `读读${name}的寄语 ↗`;
    });
  });

  const route = document.createElement('div'); route.className = 'story-route'; route.setAttribute('aria-hidden', 'true');
  route.innerHTML = '<svg viewBox="0 0 14 300" preserveAspectRatio="none"><path class="route-base" d="M7 0V300"/><path class="route-progress" pathLength="1000" d="M7 0V300"/>' + [0,60,120,180,240,300].map(y => `<circle cx="7" cy="${y}" r="3"/>`).join('') + '</svg>';
  const mobileRoute = document.createElement('div'); mobileRoute.className = 'mobile-route'; mobileRoute.setAttribute('aria-hidden', 'true');
  document.body.append(route, mobileRoute);
  let routeFrame;
  function updateRoute() {
    routeFrame = null;
    const length = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--route-progress', String(length > 0 ? Math.min(1, Math.max(0, scrollY / length)) : 0));
  }
  addEventListener('scroll', () => { if (!routeFrame) routeFrame = requestAnimationFrame(updateRoute); }, { passive: true });
  addEventListener('resize', updateRoute); updateRoute();

  function stars(x, y, count = 12, host = document.body) {
    if (reduced.matches) return;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span'); star.className = 'join-spark'; star.setAttribute('aria-hidden', 'true'); star.textContent = i % 3 ? '✦' : '·';
      star.style.left = `${x}px`; star.style.top = `${y}px`;
      const angle = i / count * Math.PI * 2, radius = coarse.matches ? 65 + Math.random() * 45 : 120 + Math.random() * 110;
      star.style.setProperty('--spark-x', `${Math.cos(angle) * radius}px`); star.style.setProperty('--spark-y', `${Math.sin(angle) * radius}px`);
      host.appendChild(star);
      const cleanup = () => { clearTimeout(timeout); star.remove(); };
      const timeout = setTimeout(cleanup, 1400);
      star.addEventListener('animationend', cleanup, { once: true });
      star.addEventListener('animationcancel', cleanup, { once: true });
    }
  }
  // Put the burst outside the code area in the top-layer dialog, so no spark obscures the QR.
  document.querySelectorAll('[data-open-qr]').forEach(link => link.addEventListener('click', () => {
    const dialog = document.querySelector('#qr-dialog');
    if (!dialog.open || reduced.matches) return;
    const rect = dialog.getBoundingClientRect();
    stars(rect.left + 15, rect.top + 25, coarse.matches ? 6 : 12, dialog); stars(rect.right - 15, rect.bottom - 20, coarse.matches ? 6 : 12, dialog);
  }));

  document.querySelector('#qr-dialog').addEventListener('close', event => { event.currentTarget.querySelectorAll('.join-spark').forEach(star => star.remove()); });

  const starCanvas = cosmos.querySelector('canvas'), waveCanvas = wave.querySelector('canvas');
  const starContext = starCanvas.getContext('2d'), waveContext = waveCanvas.getContext('2d');
  const trail = document.createElement('canvas'); trail.className = 'trail-canvas'; trail.setAttribute('aria-hidden', 'true');
  document.body.appendChild(trail); const trailContext = trail.getContext('2d');
  let particles = [], dust = [], starWidth = 0, starHeight = 0, starPointer = { x: -999, y: -999 };
  let heroVisible = false, waveVisible = false, entered = false, frame = 0;
  let audioContext, analyser, frequency;
  function sizeCanvas(canvas, context) {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, coarse.matches ? 1.5 : 2);
    const w = Math.max(1, Math.round(rect.width * dpr)), h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; context.setTransform(dpr, 0, 0, dpr, 0, 0); }
    return { w: rect.width, h: rect.height };
  }
  function drawStars() {
    const { w, h } = sizeCanvas(starCanvas, starContext);
    if (w !== starWidth || h !== starHeight || !particles.length) {
      starWidth = w; starHeight = h; particles = [];
      const columns = coarse.matches ? 8 : 16, rows = coarse.matches ? 6 : 12;
      const step = Math.min((w - 30) / columns, (h - 38) / rows);
      for (let col = 0; col <= columns; col++) for (let row = 0; row <= rows; row++) {
        if (col % (columns / 2) !== 0 && row % (rows / 2) !== 0) continue;
        const x = w / 2 + (col - columns / 2) * step, y = (h - 16) / 2 + (row - rows / 2) * step;
        particles.push({ x, y, ox: x, oy: y });
      }
    }
    starContext.clearRect(0, 0, w, h);
    particles.forEach(p => {
      if (!reduced.matches) {
        const dx = p.x - starPointer.x, dy = p.y - starPointer.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < 65) { p.x += dx / d * (65 - d) * .075; p.y += dy / d * (65 - d) * .075; }
        p.x += (p.ox - p.x) * .055; p.y += (p.oy - p.y) * .055;
      }
      starContext.fillStyle = '#a85b39'; starContext.beginPath(); starContext.arc(p.x, p.y, coarse.matches ? 1.8 : 1.5, 0, Math.PI * 2); starContext.fill();
    });
    starContext.strokeStyle = '#a85b3935';
    for (let i = 1; i < particles.length; i++) { const a = particles[i - 1], b = particles[i]; if (Math.hypot(a.x - b.x, a.y - b.y) < 27) { starContext.beginPath(); starContext.moveTo(a.x, a.y); starContext.lineTo(b.x, b.y); starContext.stroke(); } }
  }
  function drawWave() {
    const { w, h } = sizeCanvas(waveCanvas, waveContext); waveContext.clearRect(0, 0, w, h);
    const playing = analyser && !audio.paused && !reduced.matches;
    if (playing) analyser.getByteFrequencyData(frequency);
    waveContext.strokeStyle = '#a16f3b'; waveContext.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) { const bar = playing ? 2 + frequency[i + 2] / 255 * (h - 6) : 2; const x = 2 + i * (w - 4) / 42; waveContext.beginPath(); waveContext.moveTo(x, (h - bar) / 2); waveContext.lineTo(x, (h + bar) / 2); waveContext.stroke(); }
  }
  function tick() {
    frame = 0;
    if (document.hidden || reduced.matches || !entered) return;
    if (heroVisible) drawStars();
    if (waveVisible) drawWave();
    if (dust.length) {
      const { w, h } = sizeCanvas(trail, trailContext); trailContext.clearRect(0, 0, w, h);
      dust.forEach(p => { p.x += p.vx; p.y += p.vy; p.life -= .035; trailContext.globalAlpha = Math.max(0, p.life); trailContext.fillStyle = '#b88043'; trailContext.fillRect(p.x - p.size, p.y - .6, p.size * 2, 1.2); trailContext.fillRect(p.x - .6, p.y - p.size, 1.2, p.size * 2); });
      dust = dust.filter(p => p.life > 0); trailContext.globalAlpha = 1;
      if (!dust.length) trailContext.clearRect(0, 0, w, h);
    }
    if (heroVisible || (waveVisible && !audio.paused) || dust.length) wake();
  }
  function wake() { if (!frame && !document.hidden && !reduced.matches && entered) frame = requestAnimationFrame(tick); }
  const visibility = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.target === hero) { heroVisible = entry.isIntersecting; hero.classList.toggle('motion-paused', !entry.isIntersecting); }
    if (entry.target === wave) waveVisible = entry.isIntersecting;
    if (entry.target.classList.contains('voice-ribbon')) entry.target.classList.toggle('motion-paused', !entry.isIntersecting);
    wake();
  }));
  visibility.observe(hero); visibility.observe(wave); visibility.observe(document.querySelector('.voice-ribbon'));
  let resetPointer;
  function updateHeroPointer(event) {
    if (reduced.matches) return;
    const rect = hero.getBoundingClientRect(), field = cosmos.getBoundingClientRect();
    spotlight.style.setProperty('--spot-x', `${event.clientX - rect.left}px`); spotlight.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    clearTimeout(resetPointer);
    starPointer = { x: event.clientX - field.left, y: event.clientY - field.top }; wake();
  }
  hero.addEventListener('pointermove', updateHeroPointer, { passive: true });
  hero.addEventListener('pointerdown', updateHeroPointer, { passive: true });
  hero.addEventListener('pointerleave', () => { starPointer = { x: -999, y: -999 }; });
  function releaseHeroPointer() { if (coarse.matches) resetPointer = setTimeout(() => { starPointer = { x: -999, y: -999 }; }, 450); }
  hero.addEventListener('pointerup', releaseHeroPointer);
  hero.addEventListener('pointercancel', releaseHeroPointer);
  document.addEventListener('pointermove', event => {
    if (!entered || reduced.matches || coarse.matches || photoDialog.open || document.querySelector('#qr-dialog').open) return;
    for (let i = 0; i < 2; i++) dust.push({ x: event.clientX, y: event.clientY, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2, life: 1, size: 1 + Math.random() * 2 });
    dust = dust.slice(-80); wake();
  }, { passive: true });
  document.addEventListener('pointerdown', event => {
    if (entered && coarse.matches && !photoDialog.open && !document.querySelector('#qr-dialog').open && !event.target.closest('[data-open-qr]')) stars(event.clientX, event.clientY, 5);
  }, { passive: true });
  function connectAudio() {
    if (reduced.matches || (!entered && !intro.classList.contains('ready'))) return;
    try {
      if (!audioContext) { const AudioAPI = window.AudioContext || window.webkitAudioContext; if (!AudioAPI) return; audioContext = new AudioAPI(); analyser = audioContext.createAnalyser(); analyser.fftSize = 128; const source = audioContext.createMediaElementSource(audio); source.connect(analyser); analyser.connect(audioContext.destination); frequency = new Uint8Array(analyser.frequencyBinCount); }
      audioContext.resume().catch(() => {});
    } catch { /* Keep the original audio player functional if analysis is unavailable. */ }
  }
  intro.addEventListener('click', connectAudio);
  intro.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') connectAudio(); });
  document.querySelector('#music').addEventListener('click', connectAudio);
  audio.addEventListener('play', wake); audio.addEventListener('pause', drawWave);
  const entryObserver = new MutationObserver(() => {
    if (document.body.classList.contains('loaded')) { entered = true; drawStars(); drawWave(); wake(); entryObserver.disconnect(); }
  }); entryObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('motion-paused', document.hidden);
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake();
  });
  reduced.addEventListener('change', () => { if (reduced.matches) { cancelAnimationFrame(frame); frame = 0; dust = []; trailContext.clearRect(0, 0, trail.width, trail.height); } drawStars(); drawWave(); wake(); });
  addEventListener('resize', () => { drawStars(); drawWave(); });

  const chapterWords = { who: 'OUR STORIES', window: 'DISCOVER', travel: 'TOGETHER', members: 'OUR VOICES' };
  Object.entries(chapterWords).forEach(([id, word]) => { const ghost = document.createElement('div'); ghost.className = 'chapter-ghost'; ghost.setAttribute('aria-hidden', 'true'); const label = document.createElement('span'); label.textContent = word; ghost.appendChild(label); document.getElementById(id).prepend(ghost); });
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.target.id === 'join') entry.target.classList.toggle('join-lit', entry.isIntersecting);
    else if (entry.isIntersecting) { entry.target.classList.add('gold-lit'); observer.unobserve(entry.target); }
  }), { threshold: .2 });
  observer.observe(document.querySelector('#join')); document.querySelectorAll('.elder-card').forEach(card => {
    observer.observe(card);
    card.addEventListener('animationend', event => { if (event.animationName === 'elder-shine') card.classList.remove('gold-lit'); });
    card.addEventListener('pointerenter', () => { if (!reduced.matches && !coarse.matches) card.classList.add('gold-lit'); });
    card.addEventListener('pointermove', event => { if (reduced.matches || coarse.matches) return; const r = card.getBoundingClientRect(); card.style.setProperty('--gold-x', `${event.clientX - r.left}px`); card.style.setProperty('--gold-y', `${event.clientY - r.top}px`); }, { passive: true });
  });
  addEventListener('load', () => {
    updateRoute(); drawStars(); drawWave();
    if (reduced.matches || !window.gsap || !window.ScrollTrigger) return;
    document.querySelectorAll('.chapter-ghost span').forEach(span => {
      gsap.fromTo(span, { xPercent: -22 }, { xPercent: 18, ease: 'none', scrollTrigger: { trigger: span.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    figures.forEach((figure, index) => {
      gsap.fromTo(figure, { x: (index % 2 ? 1 : -1) * (coarse.matches ? 14 : 55), y: coarse.matches ? 28 : 70, rotation: (index % 2 ? 1 : -1) * (coarse.matches ? 3 : 9) }, {
        x: 0, y: 0, rotation: 0, duration: coarse.matches ? .65 : 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: figure, start: 'top 95%', once: true }
      });
    });
    document.fonts.ready.then(() => { ScrollTrigger.refresh(); updateRoute(); });
  });
})();
