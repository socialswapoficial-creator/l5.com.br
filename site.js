const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}

menu.addEventListener('click', () => {
  if (nav.classList.toggle('open')) {
    menu.setAttribute('aria-expanded', 'true');
  } else {
    closeMenu();
  }
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

function initializeContentControls() {
  const categories = document.querySelectorAll('[data-team]');
  categories.forEach(button => {
    button.setAttribute('aria-controls', button.dataset.team);
    button.addEventListener('click', () => {
      categories.forEach(option => {
        const active = option === button;
        option.setAttribute('aria-pressed', String(active));
        document.getElementById(option.dataset.team).hidden = !active;
      });
    });
  });
  
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const tracks = [...carousel.querySelectorAll('[data-track]')];
    const buttons = carousel.querySelectorAll('[data-shift]');
    const current = () => tracks.find(track => !track.closest('[hidden]'));
    const update = () => {
      const track = current();
      buttons[0].disabled = !track || track.scrollLeft < 2;
      buttons[1].disabled = !track || track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      const track = current();
      if (!track?.firstElementChild) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = track.firstElementChild.getBoundingClientRect().width + gap;
      track.scrollBy({ left: Number(button.dataset.shift) * step });
    }));
    tracks.forEach(track => track.addEventListener('scroll', update, { passive: true }));
    carousel.querySelectorAll('[data-team]').forEach(button => button.addEventListener('click', update));
    window.addEventListener('resize', update);
    update();
  });
  
  const trainingButtons = document.querySelectorAll('[data-training]');
  trainingButtons.forEach(button => {
    button.addEventListener('click', () => {
      trainingButtons.forEach(option => {
        const selected = option === button;
        const panel = document.getElementById(option.dataset.training);
        option.setAttribute('aria-pressed', String(selected));
        panel.hidden = !selected;
        if (!selected) panel.querySelectorAll('video').forEach(video => video.pause());
      });
    });
  });
}

function contentElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function contentMedia(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && ['l5combr.vercel.app', 'escola-l5.vendasalcapone435.chatgpt.site',
      'ayfgfqdtqyrdhnafqgkh.supabase.co'].includes(url.hostname)) return url.href;
  } catch { /* Ignore invalid media paths. */ }
  return '';
}

function categoryButton(group, index, key, prefix) {
  const button = contentElement('button', '', group.name);
  button.type = 'button';
  button.dataset[key] = prefix + index;
  button.setAttribute('aria-controls', prefix + index);
  button.setAttribute('aria-pressed', String(index === 0));
  return button;
}

function renderLiveContent(data) {
  const roster = document.querySelector('#jogadores [data-carousel]');
  const playerTabs = roster.querySelector('.switch');
  roster.querySelectorAll('.roster').forEach(panel => panel.remove());
  playerTabs.replaceChildren();
  data.player.forEach((group, index) => {
    playerTabs.append(categoryButton(group, index, 'team', 'player-category-'));
    const panel = contentElement('div', 'roster');
    panel.id = 'player-category-' + index;
    panel.hidden = index !== 0;
    const track = contentElement('ul', 'player-track');
    track.dataset.track = '';
    track.tabIndex = 0;
    track.setAttribute('aria-label', 'Jogadores do ' + group.name);
    group.items.forEach(item => {
      const url = contentMedia(item.url);
      if (!url) return;
      const card = contentElement('li', 'player');
      const image = contentElement('img');
      image.src = url;
      image.alt = 'Retrato de atleta do ' + group.name;
      image.width = 504;
      image.height = 672;
      image.loading = 'lazy';
      const category = contentElement('span', '', group.name);
      category.setAttribute('aria-hidden', 'true');
      card.append(image, category);
      track.append(card);
    });
    if (!track.children.length) track.append(contentElement('li', '', 'Fotos em breve.'));
    panel.append(track);
    roster.append(panel);
  });

  const trainingTabs = document.querySelector('.training-switch');
  const trainingGrid = document.querySelector('.training-grid');
  trainingTabs.replaceChildren();
  trainingGrid.replaceChildren();
  data.training.forEach((group, index) => {
    trainingTabs.append(categoryButton(group, index, 'training', 'training-panel-'));
    const panel = contentElement('div');
    panel.id = 'training-panel-' + index;
    panel.hidden = index !== 0;
    Object.assign(panel.style, { display: 'grid', gap: '16px' });
    group.items.forEach(item => {
      const url = contentMedia(item.url);
      if (!url) return;
      const card = contentElement('article', 'training-card');
      const heading = contentElement('h3', '', item.title);
      heading.id = 'train-' + item.id;
      const video = contentElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.width = 720;
      video.height = 1280;
      video.setAttribute('aria-labelledby', heading.id);
      const poster = contentMedia(item.poster);
      if (poster) video.poster = poster;
      video.src = url;
      card.append(heading, video);
      panel.append(card);
    });
    if (!panel.children.length) panel.append(contentElement('p', '', 'Vídeos em breve.'));
    trainingGrid.append(panel);
  });
  if (!trainingGrid.children.length) trainingGrid.append(contentElement('p', '', 'Vídeos em breve.'));

  const agenda = document.querySelector('#agenda-cards');
  agenda.replaceChildren();
  data.match.forEach(group => group.items.forEach(item => {
    const card = contentElement('article', 'match');
    const badges = contentElement('div', 'match-badges');
    const crest = contentElement('img');
    crest.src = 'img/escudo-4k.webp';
    crest.alt = 'L5';
    crest.width = 62;
    crest.height = 62;
    const opponentUrl = contentMedia(item.url);
    const opponent = opponentUrl ? contentElement('img') :
      contentElement('span', 'match-opponent', item.id === 'm1' ? '?' : item.title.slice(0, 3).toUpperCase());
    if (opponentUrl) {
      opponent.src = opponentUrl;
      opponent.alt = item.title;
      opponent.width = 62;
      opponent.height = 62;
    } else {
      opponent.setAttribute('aria-label', item.title);
    }
    badges.append(crest, contentElement(item.score ? 'strong' : 'span', '', item.score || '×'), opponent);
    const body = contentElement('div', 'match-body');
    body.append(contentElement('h3', '', item.id === 'm1' ? item.title : 'L5 × ' + item.title),
      contentElement('p', '', [group.name === 'Geral' ? '' : group.name, item.note].filter(Boolean).join(' · ')),
      contentElement('b', '', item.state));
    card.append(badges, body);
    agenda.append(card);
  }));
  if (!agenda.children.length) agenda.append(contentElement('p', '', 'Nenhum jogo publicado.'));
}

async function loadLiveContent() {
  try {
    const response = await fetch('https://ayfgfqdtqyrdhnafqgkh.supabase.co/rest/v1/l5_site_content?id=eq.1&select=content', {
      headers: { apikey: 'sb_publishable_hvJL2DD4lxGGEJp20Myr0g_cHBGm-_m' },
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      const rows = await response.json();
      const data = rows[0]?.content;
      if (data && ['player', 'training', 'match'].every(key => Array.isArray(data[key]))) renderLiveContent(data);
    }
  } catch { /* Keep the bundled content if the editor service is unavailable. */ }
  initializeContentControls();
}
loadLiveContent();

const crm = document.querySelector('#crm');
const feedback = document.querySelector('#feedback');
const phone = crm.elements.telefone;
phone.addEventListener('input', () => phone.setCustomValidity(''));
crm.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(crm);
  const digits = String(data.get('telefone')).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (!/^\d{10,11}$/.test(digits)) {
    phone.setCustomValidity('Informe o telefone com DDD.');
    phone.reportValidity();
    return;
  }
  const button = crm.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  feedback.textContent = 'Enviando…';
  try {
    const response = await fetch('https://ayfgfqdtqyrdhnafqgkh.supabase.co/rest/v1/l5_applications', {
      method: 'POST',
      headers: { apikey: 'sb_publishable_hvJL2DD4lxGGEJp20Myr0g_cHBGm-_m', 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({
        student_name: String(data.get('aluno')).trim(),
        guardian_name: String(data.get('responsavel')).trim(),
        guardian_phone: '+55' + digits,
        category: String(data.get('categoria')).trim(),
      }),
    });
    if (!response.ok) throw new Error();
    crm.reset();
    feedback.textContent = 'Pré-inscrição enviada. A equipe da L5 entrará em contato.';
  } catch {
    feedback.textContent = 'Não foi possível enviar agora. Confira os dados e tente novamente.';
  } finally {
    button.disabled = false;
  }
});
crm.addEventListener('input', () => { feedback.textContent = ''; });

if ('IntersectionObserver' in window &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const openings = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle('is-open', isIntersecting);
    });
  }, { rootMargin: '-5% 0px -12% 0px' });

  document.querySelectorAll('#jogos, #jogadores').forEach(section => {
    section.classList.add('scroll-opening');
    section.querySelector(':scope > .wrap').classList.remove('reveal');
    section.addEventListener('focusin', () => section.classList.add('is-open'));
    openings.observe(section);
  });

  let delay = 180;
  document.querySelectorAll('.coach .eyebrow, .coach h2, .coach p:not(.eyebrow)')
    .forEach(element => {
      const label = element.textContent;
      element.setAttribute('aria-label', label);
      const text = document.createElement('span');
      text.setAttribute('aria-hidden', 'true');
      for (const word of label.split(' ')) {
        if (text.childNodes.length) text.append(' ');
        const group = document.createElement('span');
        group.style.whiteSpace = 'nowrap';
        for (const letter of word) {
          const span = document.createElement('span');
          span.className = 'coach-letter';
          span.style.setProperty('--letter-delay', delay + 'ms');
          span.textContent = letter;
          group.append(span);
          delay += 7;
        }
        text.append(group);
      }
      element.replaceChildren(text);
    });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

const signupBackground = document.querySelector('.signup-background');
const compactSignup = matchMedia('(max-width: 760px)');
const reducedSignupMotion = matchMedia('(prefers-reduced-motion: reduce)');
let signupVisible = false;

function updateSignupBackground() {
  if (!signupVisible || reducedSignupMotion.matches) {
    signupBackground.pause();
    return;
  }

  const file = compactSignup.matches ? 'jogadores-mobile.mp4' : 'jogadores-desktop.mp4';
  if (signupBackground.dataset.file !== file) {
    signupBackground.dataset.file = file;
    signupBackground.preload = 'auto';
    signupBackground.src = 'https://escola-l5.vendasalcapone435.chatgpt.site/media/' + file;
  }
  signupBackground.play().catch(() => {});
}

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    signupVisible = entry.isIntersecting;
    updateSignupBackground();
  }, { rootMargin: '650px 0px' }).observe(signupBackground);
} else {
  signupVisible = true;
  updateSignupBackground();
}

compactSignup.addEventListener('change', updateSignupBackground);
reducedSignupMotion.addEventListener('change', updateSignupBackground);
