(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/919762762450?text=';

  /* gallery: a stack of arched cards you flick through */
  const sets = { bridal: 8, engagement: 5, festival: 5 };
  const wrap = $('.deck .swiper-wrapper');
  const glow = $('.deck-glow');
  const ask = $('.ask');
  let set = 'bridal', deck;

  function current() {
    const src = `assets/${set}-${deck.realIndex + 1}.webp`;
    glow.src = src;
    ask.href = WA + encodeURIComponent(`Namaste Jay ji, I like ${set} design number ${deck.realIndex + 1} on your website. Can you tell me the price?`);
  }
  function build() {
    if (deck) deck.destroy(true, true);
    wrap.innerHTML = Array.from({ length: sets[set] }, (_, i) =>
      `<div class="swiper-slide"><img src="assets/${set}-${i + 1}.webp" alt="${set} mehandi design ${i + 1}" loading="lazy"></div>`).join('');
    deck = new Swiper('.deck', {
      effect: 'cards', grabCursor: true, rewind: true,
      cardsEffect: { perSlideOffset: 9, perSlideRotate: 4, slideShadows: false },
      navigation: { prevEl: '.prev', nextEl: '.next' },
      on: { click: s => s.clickedSlide && open($('img', s.clickedSlide)) }
    });
    deck.on('slideChange', current);
    current();
  }
  $$('.chips button').forEach(b => b.addEventListener('click', () => {
    set = b.dataset.set;
    $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
    build();
    if (!calm && window.gsap) gsap.from('.deck', { rotate: -6, scale: .9, duration: .5, ease: 'back.out(2)' });
  }));

  const viewer = $('.viewer');
  function open(img) {
    const v = $('img', viewer);
    v.src = img.src; v.alt = img.alt;
    viewer.showModal();
  }
  viewer.addEventListener('click', () => viewer.close());
  $$('.collage img').forEach(i => i.addEventListener('click', () => open(i)));
  build();

  /* mehandi colour: orange on day one, deep maroon after two days */
  const stages = [
    ['Paste just removed', 'Day of mehandi', 'The stain starts bright orange. Keep water away for now.'],
    ['Getting warmer', 'About 12 hours', 'It turns reddish brown. A little oil helps protect it.'],
    ['Rich and red', 'About 24 hours', 'The designs and shading stand out clearly.'],
    ['Deep maroon', 'About 48 hours', 'Full colour. Book your mehandi two days before the wedding.']
  ];
  const range = $('#stain'), hand = $('.arch img');
  function stain(p) {
    const k = p / 100;
    hand.style.filter = `sepia(${.08 * (1 - k)}) saturate(${1.25 - .1 * k}) hue-rotate(${11 - 27 * k}deg) brightness(${1.18 - .44 * k}) contrast(${.88 + .34 * k})`;
    const s = stages[Math.min(3, Math.floor(k * 4))];
    $('#stageName').textContent = s[0]; $('#stageTime').textContent = s[1]; $('#stageTip').textContent = s[2];
    range.value = p;
  }
  range.addEventListener('input', () => stain(+range.value));
  stain(0);

  /* cone video plays only while visible */
  const video = $('.cone video');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !calm) video.play().catch(() => {}); else video.pause();
  }, { threshold: .25 }).observe(video);
  if (calm) video.controls = true;

  /* booking form to WhatsApp */
  const form = $('#form');
  form.date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const date = d.get('date').split('-').reverse().join('/');
    let msg = `Namaste Jay ji, I am ${d.get('name')}. I want ${d.get('occ').toLowerCase()} mehandi on ${date}.`;
    if (d.get('area')) msg += ` Home service area: ${d.get('area')}.`;
    window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* header and dock */
  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('solid', scrollY > 40), { passive: true });
  new IntersectionObserver(([e]) => $('.dock').classList.toggle('away', e.isIntersecting), { threshold: .15 })
    .observe($('.form-card'));

  if (calm) return;

  /* hero slideshow */
  const shots = $$('.hero-photos img');
  let n = 0;
  setInterval(() => {
    shots[n].classList.remove('on');
    n = (n + 1) % shots.length;
    shots[n].classList.add('on');
  }, 5000);

  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (window.Lenis && matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* one opening moment: the vine is drawn like a cone line while the words rise */
  document.fonts.ready.then(() => {
    const words = new SplitText('h1', { type: 'words' }).words;
    gsap.timeline()
      .from('.vine path', { drawSVG: 0, duration: 2.6, ease: 'power1.inOut', stagger: .25 }, 0)
      .from(words, { yPercent: 60, opacity: 0, filter: 'blur(8px)', stagger: .08, duration: .8, ease: 'power3.out' }, .15)
      .from('.hero-card', { y: 40, opacity: 0, duration: .8, ease: 'power3.out' }, .6);
  });

  const track = $('.ribbon-track');
  track.innerHTML += track.innerHTML;
  const loop = gsap.to(track, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: s => {
    gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 400, 4), duration: .2, overwrite: true,
      onComplete: () => gsap.to(loop, { timeScale: 1, duration: .8 }) });
  } });

  if (getComputedStyle($('.colour-stage')).position === 'sticky') {
    ScrollTrigger.create({ trigger: '.colour', start: 'top top', end: 'bottom bottom', onUpdate: s => stain(Math.round(s.progress * 100)) });
  }

  $$('.collage figure').forEach(f => gsap.fromTo(f,
    { yPercent: -f.dataset.speed }, { yPercent: +f.dataset.speed, ease: 'none', scrollTrigger: { trigger: f, scrub: true, start: 'top bottom', end: 'bottom top' } }));

  gsap.fromTo('.book-bg', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.book', scrub: true, start: 'top bottom', end: 'top top' } });
})();
