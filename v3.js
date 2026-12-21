// ===== v3: fluxo interativo, cortinas das fotos e parallax =====
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Fluxo "Seu fluxo, automatizado"
  const steps = [...document.querySelectorAll('.flow-board .step')];
  const detail = document.querySelector('#step-detail');
  const texts = [
    ['Coleta de informações', 'Dados de sistemas, portais, e-mails e documentos capturados por horário ou evento.'],
    ['Leitura, validação e consolidação', 'A IA interpreta as informações e aplica as regras definidas para cada processo.'],
    ['Entrega no destino certo', 'Lançamento no sistema, envio de comunicados e registro de cada atividade executada.']
  ];
  let stepIndex = 1, stepTimer, userPicked = false;
  function setStep(i) {
    stepIndex = i;
    steps.forEach((s, n) => s.setAttribute('aria-pressed', String(n === i)));
    if (detail) {
      detail.innerHTML = `<b>${texts[i][0]}</b><p>${texts[i][1]}</p>`;
      detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
    }
  }
  steps.forEach((s, i) => s.addEventListener('click', () => { userPicked = true; clearInterval(stepTimer); setStep(i); }));
  if (steps.length && !reduce.matches) {
    stepTimer = setInterval(() => { if (!userPicked && !document.hidden) setStep((stepIndex + 1) % steps.length); }, 3600);
  }

  // Cortina nas fotos + reveal das novas peças
  const photos = [...document.querySelectorAll('.bi-card .photo')];
  photos.forEach(p => p.classList.add('curtain'));
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible'); io.unobserve(e.target);
        e.target.querySelectorAll('[data-count]').forEach(el => typeof countUp === 'function' && countUp(el));
      }
    }), {threshold: .12});
    photos.forEach(p => io.observe(p));
  } else {
    photos.forEach(p => p.classList.add('visible'));
  }

  // Parallax suave nas imagens de fundo: só no computador (no celular a rolagem é do sistema e o efeito tremeria)
  const layers = [...document.querySelectorAll('.parallax')].filter(el => el.offsetParent !== null);
  const desktop = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 851px)').matches;
  if (layers.length && desktop && !reduce.matches) {
    layers.forEach(el => { el.style.willChange = 'transform'; });
    let ticking = false;
    const update = () => {
      ticking = false;
      layers.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const progress = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.transform = `translate3d(0, ${(progress * -60).toFixed(1)}px, 0)`;
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, {passive: true});
    addEventListener('resize', update);
    update();
  }
})();

// ===== Chatbot: conversa animada no celular =====
(function () {
  const chat = document.querySelector('.phone-chat');
  if (!chat) return;
  const items = [...chat.children];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { items.forEach(el => { if (!el.classList.contains('typing')) el.classList.add('shown'); }); return; }
  let timers = [], running = false;
  function play() {
    timers.forEach(clearTimeout); timers = [];
    items.forEach(el => el.classList.remove('shown'));
    let t = 400;
    items.forEach((el, i) => {
      if (el.classList.contains('typing')) {
        timers.push(setTimeout(() => el.classList.add('shown'), t));
        t += 1300;
        timers.push(setTimeout(() => el.classList.remove('shown'), t));
      } else {
        timers.push(setTimeout(() => el.classList.add('shown'), t));
        t += 1500;
      }
    });
    timers.push(setTimeout(() => { if (running) play(); }, t + 3500));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; play(); }
      else if (!e.isIntersecting && running) { running = false; timers.forEach(clearTimeout); }
    }, {threshold: .3}).observe(chat);
  } else { running = true; play(); }
})();

// ===== Vídeo institucional do topo: capa com botão de play; controles do vídeo aparecem ao tocar =====
(function () {
  const box = document.querySelector('.hero-video');
  if (!box) return;
  const video = box.querySelector('video'), play = box.querySelector('.video-play');
  video.removeAttribute('controls');                 // sem JS os controles nativos continuam disponíveis
  const start = () => { video.controls = true; video.play().catch(() => {}); };
  play.addEventListener('click', start);
  video.addEventListener('click', () => { if (!video.controls) start(); });
  video.addEventListener('play', () => box.classList.add('playing'));
  video.addEventListener('ended', () => { box.classList.remove('playing'); video.controls = false; video.currentTime = 0; video.load(); });
  // ao sair da tela, pausa (não fica tocando som sem ninguém ver)
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (!e.isIntersecting && !video.paused) video.pause(); }, {threshold: .2}).observe(box);
})();

// ===== v10: títulos entram palavra por palavra =====
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('kw-on'); io.unobserve(e.target); } }), {threshold: .3});
  document.querySelectorAll('main h2').forEach(t => {
    let i = 0;
    const walker = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), nos = [];
    while (walker.nextNode()) nos.push(walker.currentNode);
    nos.forEach(no => {
      const f = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) { f.append(p); return; }
        const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--wi', i++); s.textContent = p; f.append(s);
      });
      no.replaceWith(f);
    });
    t.classList.add('kw'); io.observe(t);
  });
})();

// ===== v10: "Como funciona" em três cenas, junto com a lista ao lado =====
(function () {
  const palco = document.querySelector('.flow3');
  if (!palco) return;
  const botoes = [...palco.querySelectorAll('.flow3-nav button')], itens = [...document.querySelectorAll('.feature-copy li')];
  let atual = 0, timer, visivel = false;
  function cena(i) {
    atual = i; palco.dataset.cena = i;
    botoes.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    itens.forEach((l, n) => l.classList.toggle('flow-selected', n === i));
  }
  function ciclo() { clearInterval(timer); if (visivel && !document.hidden) timer = setInterval(() => cena((atual + 1) % 3), 3600); }
  botoes.forEach((b, i) => b.addEventListener('click', () => { cena(i); ciclo(); }));
  itens.forEach((l, i) => l.addEventListener('click', () => { cena(i); ciclo(); }));
  cena(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ciclo(); }, {threshold: .25}).observe(palco);
  document.addEventListener('visibilitychange', ciclo);
})();
