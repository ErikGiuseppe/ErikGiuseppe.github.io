/* Erik Giuseppe Kato Bandeira — Portfólio
   Interações pequenas e com propósito. Nada aqui é obrigatório para ler o site. */

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Nav: fundo ao rolar + seção ativa ---------- */
  const nav = document.querySelector('[data-nav]');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const links = [...document.querySelectorAll('[data-nav-link]')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        byId.get(entry.target.id)?.classList.add('is-active');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  byId.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });
  // Ao chegar no hero ou no contato, nenhum link fica ativo
  ['topo', 'contato'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    new IntersectionObserver(
      ([entry]) => entry.isIntersecting && links.forEach((a) => a.classList.remove('is-active')),
      { rootMargin: '-45% 0px -50% 0px' }
    ).observe(el);
  });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const menuLinks = [...menu.querySelectorAll('a')];
  menuLinks.forEach((a, i) => a.style.setProperty('--i', i));
  let closeTimer;

  const setMenu = (open) => {
    clearTimeout(closeTimer);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      menuLinks[0]?.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      closeTimer = setTimeout(() => (menu.hidden = true), 220); // saída mais rápida que a entrada
    }
  };

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menuLinks.forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 721px)').addEventListener('change', (e) => e.matches && setMenu(false));

  /* ---------- Reveal ao rolar: uma entrada por bloco, uma vez ---------- */
  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    [...group.querySelectorAll('[data-reveal]')].forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, 4) * 90}ms`);
    });
  });

  // Projetos lado a lado: o segundo da linha entra um pouco depois
  const projects = [...document.querySelectorAll('.projects > .project')];
  projects.forEach((el, i) => {
    const prev = projects[i - 1];
    if (prev && !el.classList.contains('project--wide') && !prev.classList.contains('project--wide')) {
      el.style.setProperty('--reveal-delay', '100ms');
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

  /* ---------- Console de API ---------- */
  const consoleEl = document.querySelector('[data-console]');
  if (consoleEl) {
    const send = consoleEl.querySelector('[data-console-send]');
    const status = consoleEl.querySelector('[data-console-status]');
    const time = consoleEl.querySelector('[data-console-time]');
    const lines = [...consoleEl.querySelectorAll('.cl')];
    let busy = false;

    const run = (delay = 0) => {
      if (busy) return;
      busy = true;
      const latency = Math.round(28 + Math.random() * 46);
      const wait = reduceMotion.matches ? 120 : 260 + latency * 4;

      consoleEl.style.setProperty('--latency', `${wait}ms`);
      lines.forEach((l) => (l.style.transitionDelay = ''));
      status.textContent = 'Aguardando…';
      time.textContent = '— ms';

      consoleEl.classList.add('is-loading');
      setTimeout(() => {
        consoleEl.classList.add('is-fetching');
        setTimeout(() => {
          lines.forEach((l, i) => {
            // espaçamento decrescente: as primeiras linhas puxam o ritmo
            l.style.transitionDelay = reduceMotion.matches ? '0ms' : `${Math.round(Math.sqrt(i) * 70)}ms`;
          });
          consoleEl.classList.remove('is-loading', 'is-fetching');
          status.textContent = '200 OK';
          time.textContent = `${latency} ms`;
          setTimeout(() => (busy = false), 400);
        }, wait);
      }, delay);
    };

    send.addEventListener('click', () => run());
    // Primeira resposta chega junto com a entrada do hero
    run(reduceMotion.matches ? 0 : 650);
  }

  /* ---------- Onda do discador (estática, determinística) ---------- */
  const wave = document.querySelector('[data-wave]');
  if (wave) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 56; i++) {
      const env = Math.sin((i / 55) * Math.PI);
      const h = 0.12 + env * (0.35 + 0.5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
      const bar = document.createElement('span');
      bar.style.setProperty('--h', h.toFixed(3));
      frag.appendChild(bar);
    }
    wave.appendChild(frag);
  }

  /* ---------- Copiar e-mail ---------- */
  const copyBtn = document.querySelector('[data-copy]');
  const copyStatus = document.querySelector('[data-copy-status]');
  if (copyBtn) {
    let t;
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = Object.assign(document.createElement('textarea'), { value });
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      copyBtn.classList.add('is-copied');
      copyStatus.textContent = 'E-mail copiado para a área de transferência';
      clearTimeout(t);
      t = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyStatus.textContent = '';
      }, 1800);
    });
  }

  /* ---------- Relógio de São Paulo + ano ---------- */
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
    });
    const tick = () => (clock.textContent = fmt.format(new Date()));
    tick();
    setInterval(tick, 15000);
  }
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
