(() => {
  const root = document.documentElement;
  if (window.FALTOU_APK) {
    document.querySelectorAll('[data-apk]').forEach((a) => (a.href = window.FALTOU_APK));
    document.querySelectorAll('[data-ready]').forEach((n) => (n.hidden = false));
    document.querySelectorAll('[data-soon]').forEach((n) => (n.hidden = true));
  }

  if (window.FALTOU_VERSION) {
    document.querySelectorAll('[data-version]').forEach((n) => (n.textContent = window.FALTOU_VERSION));
  }

  const news = window.FALTOU_NOVIDADES || [];
  if (news.length) {
    const list = document.querySelector('.news ul');
    news.forEach(([title, text]) => {
      const item = list.appendChild(document.createElement('li'));
      item.appendChild(document.createElement('h3')).textContent = title;
      item.appendChild(document.createElement('p')).textContent = text;
    });
    document.querySelectorAll('[data-news]').forEach((n) => (n.hidden = false));
  }

  if (window.FALTOU_APK && window.FALTOU_RELEASES) {
    // Se o GitHub não responder (ou passar do limite de consultas), o número só não aparece.
    fetch(window.FALTOU_RELEASES)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((releases) => {
        const total = releases
          .flatMap((release) => release.assets)
          .filter((asset) => asset.name === 'faltou.apk')
          .reduce((sum, asset) => sum + asset.download_count, 0);
        if (!total) return;
        document.querySelectorAll('[data-downloads]').forEach((n) => {
          n.textContent = ` · ${total.toLocaleString('pt-BR')} ${total === 1 ? 'download' : 'downloads'}`;
          n.hidden = false;
        });
      })
      .catch(() => {});
  }

  const money = (cents) => 'R$ ' + (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('.pause');
  let paused = false;

  const sums = [0, 6228, 8608, 9387, 10386, 11883];
  const extra = {
    hero(el, step) {
      const n = Math.min(step, 5);
      el.querySelector('[data-count]').textContent = n === 1 ? '1 item' : n + ' itens';
      count(el.querySelector('[data-total]'), sums[n]);
      count(el.querySelector('[data-big]'), sums[n]);
    },
    total(el, step) {
      const qty = step < 2 ? 1 : step < 4 ? 2 : 3;
      el.querySelector('[data-qty]').textContent = qty;
      count(el.querySelector('[data-sum]'), 12602 + qty * 1890);
      el.querySelector('[data-ping]').classList.toggle('on', step === 2 || step === 4);
    },
    miss(el, step) {
      const left = 3 - Math.floor(Math.min(step, 6) / 2);
      el.querySelector('[data-left]').parentNode.innerHTML = left === 0
        ? '<b data-left>Tudo</b> do costume já entrou'
        : `<b data-left>${left} ${left === 1 ? 'item' : 'itens'}</b> do costume ainda não ${left === 1 ? 'entrou' : 'entraram'}`;
    },
    month(el, step) {
      count(el.querySelector('[data-month]'), [15242, 15242, 21672, 27844][Math.min(step, 3)]);
    },
  };

  function count(node, to) {
    cancelAnimationFrame(node.raf);
    const from = node.value || 0;
    node.value = to;
    if (reduce.matches || paused || from === to) return void (node.textContent = money(to));
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 450);
      node.textContent = money(Math.round(from + (to - from) * t));
      if (t < 1) node.raf = requestAnimationFrame(tick);
    };
    node.raf = requestAnimationFrame(tick);
  }

  const scenes = [...document.querySelectorAll('.scene')].map((el) => ({
    el, name: el.dataset.scene, steps: +el.dataset.steps, from: +el.dataset.from || 0, step: +el.dataset.from || 0, hold: 0, visible: false,
  }));

  function draw(scene) {
    const { el, step } = scene;
    el.querySelectorAll('[data-at]').forEach((n) => n.classList.toggle('on', step >= +n.dataset.at));
    el.querySelectorAll('[data-off]').forEach((n) =>
      n.classList.toggle('off', step >= +n.dataset.off || step < +(n.dataset.on || 0)));
    el.querySelectorAll('[data-out]').forEach((n) => {
      n.classList.toggle('press', step === +n.dataset.press);
      n.classList.toggle('out', step >= +n.dataset.out);
    
    });
    extra[scene.name]?.(el, step);
  }

  const still = { miss: 0 };
  function rest() {
    scenes.forEach((s) => {
      s.step = still[s.name] ?? s.steps;
      draw(s);
    });
  }

  let timer;
  function run() {
    clearInterval(timer);
    const stopped = paused || reduce.matches;
    root.classList.toggle('still', stopped);
    button.hidden = reduce.matches;
    if (stopped) return rest();
    timer = setInterval(() => {
      if (document.hidden) return;
      scenes.forEach((s) => {
        if (!s.visible) return;
        if (s.step >= s.steps) {
          if (++s.hold < 3) return;
          s.hold = 0;
          s.step = s.from;
        } else s.step++;
        draw(s);
      });
    }, 850);
  }

  const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
    scenes.find((s) => s.el === e.target).visible = e.isIntersecting;
  }), { threshold: 0.35 });
  scenes.forEach((s) => watch.observe(s.el));

  button.addEventListener('click', () => {
    paused = !paused;
    button.setAttribute('aria-pressed', paused);
    button.setAttribute('aria-label', paused ? 'Retomar animações' : 'Pausar animações');
    run();
  });
  reduce.addEventListener('change', () => {
    scenes.forEach((s) => (s.step = s.from, draw(s)));
    run();
  });

  const enter = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    enter.unobserve(e.target);
    if (paused || reduce.matches) return;
    e.target.animate([{ transform: 'translateY(56px) scale(.94)' }, { transform: 'none' }],
      { duration: 800, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  }), { threshold: 0.1 });
  document.querySelectorAll('.feature .stage, .feature .copy, .receipt, .shot, .install li').forEach((n) => enter.observe(n));

  const themes = document.querySelector('.themes');
  const arrows = document.querySelector('.arrows');
  const sets = [...document.querySelectorAll('.shots')];
  const current = () => sets.find((s) => !s.hidden);
  function edges() {
    const box = current();
    const max = box.scrollWidth - box.clientWidth;
    arrows.hidden = max < 2;
    arrows.firstElementChild.disabled = box.scrollLeft < 2;
    arrows.lastElementChild.disabled = box.scrollLeft > max - 2;
  }
  function theme(name) {
    sets.forEach((s) => (s.hidden = s.dataset.set !== name));
    themes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === name));
    edges();
  }
  themes.hidden = false;
  themes.addEventListener('click', (e) => e.target.dataset.theme && theme(e.target.dataset.theme));
  arrows.addEventListener('click', (e) => {
    const dir = +e.target.dataset.dir;
    if (dir) current().scrollBy({ left: dir * current().clientWidth * 0.8, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  sets.forEach((s) => s.addEventListener('scroll', edges, { passive: true }));
  addEventListener('resize', edges);
  const dark = matchMedia('(prefers-color-scheme: dark)');
  dark.addEventListener('change', () => theme(dark.matches ? 'dark' : 'light'));
  theme(dark.matches ? 'dark' : 'light');

  const dock = document.querySelector('.dock');
  const seen = new Set();
  const away = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    dock.hidden = seen.size > 0;
  });
  document.querySelectorAll('.hero .cta, .install .cta, .final').forEach((n) => away.observe(n));

  root.classList.add('js');
  scenes.forEach(draw);
  run();
})();
