(() => {
  'use strict';

  const dialog = document.querySelector('#qr-dialog');
  let opener;
  document.querySelectorAll('[data-open-qr]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    opener = link;
    dialog.showModal();
    document.body.classList.add('qr-open');
  }));
  dialog.querySelector('.qr-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('qr-open');
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  if (Date.now() >= Date.parse('2026-09-27T00:00:00+08:00')) {
    document.querySelectorAll('[data-expiry]').forEach(element => {
      element.textContent = '此二维码已超过标注的 9 月 26 日有效期，请向宣讲队成员获取最新入群码。';
      element.classList.add('expired');
    });
  }
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  // An individual animation per click, with no permanent particle render loop.
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || document.body.classList.contains('intro-pending') || document.body.classList.contains('qr-open')) return;
    const bloom = document.createElement('span');
    bloom.className = 'click-bloom';
    bloom.setAttribute('aria-hidden', 'true');
    bloom.style.left = `${event.clientX}px`;
    bloom.style.top = `${event.clientY}px`;
    document.body.appendChild(bloom);
    bloom.addEventListener('animationend', () => bloom.remove(), { once: true });
  }, { passive: true });

  window.addEventListener('load', () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    const story = document.querySelector('.scroll-story');
    const phrases = [...story.children];
    story.classList.add('story-ready');
    ScrollTrigger.create({
      trigger: story, start: 'top 85%', end: 'bottom 45%',
      onUpdate: self => phrases.forEach((phrase, index) => {
        phrase.classList.toggle('is-lit', self.progress >= (index + 1) / (phrases.length + 1));
      })
    });
    // Translate only the lettering, keeping the surrounding layout and scroll native.
    gsap.fromTo('.travel-head .en-big', { x: -28 }, {
      x: 28, ease: 'none',
      scrollTrigger: { trigger: '.travel-head', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
})();
