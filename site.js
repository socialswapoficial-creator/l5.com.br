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
    buttons[0].disabled = track.scrollLeft < 2;
    buttons[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    const track = current();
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
      if (!selected) panel.querySelector('video').pause();
    });
  });
});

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
