/* iDrive — site interactions. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const dl = (window.dataLayer = window.dataLayer || []);
  const track = (event, data = {}) => dl.push({ event, ...data });
  const pageCity = document.body.className.match(/page-(?!home|city)(\w+)/)?.[1] || 'network';

  /* ---------- Analytics: deferred GTM / GA (not on local dev hosts) ---------- */
  let analyticsLoaded = false;
  const isDev = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(location.hostname) || location.protocol === 'file:';
  function loadAnalytics() {
    if (analyticsLoaded || isDev || window.IDRIVE_PREVIEW || !window.IDRIVE_ANALYTICS) return;
    analyticsLoaded = true;
    const { gtm, ga } = window.IDRIVE_ANALYTICS;
    const add = (src) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
    dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    add(`https://www.googletagmanager.com/gtm.js?id=${gtm}`);
    if (ga && ga.length) {
      window.gtag = function () { dl.push(arguments); };
      window.gtag('js', new Date());
      ga.forEach((id) => window.gtag('config', id));
      add(`https://www.googletagmanager.com/gtag/js?id=${ga[0]}`);
    }
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((e) => addEventListener(e, loadAnalytics, { once: true, passive: true }));
  addEventListener('load', () => setTimeout(loadAnalytics, 3500));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track === 'phone' ? 'phone_click' : 'messenger_click', { city: pageCity, link: a.getAttribute('href') });
  });

  /* ---------- Header state ---------- */
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- City dropdown ---------- */
  $$('[data-dropdown]').forEach((dd) => {
    const btn = $('[data-dropdown-btn]', dd);
    const menu = $('[data-dropdown-menu]', dd);
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  /* ---------- Mobile menu ---------- */
  const burger = $('[data-burger]');
  const mobileMenu = $('[data-mobile-menu]');
  const setMenu = (open) => {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    mobileMenu.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  burger && burger.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('[data-close-menu]').forEach((el) => el.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mobileMenu && !mobileMenu.hidden) { setMenu(false); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1100 && mobileMenu && !mobileMenu.hidden) setMenu(false); });

  /* ---------- Dialogs ---------- */
  const openDialog = (dlg) => {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  };
  const closeDialog = (dlg) => { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); };
  $$('[data-modal]').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(dlg); });
    $$('[data-modal-close]', dlg).forEach((b) => b.addEventListener('click', () => closeDialog(dlg)));
  });

  const leadModal = $('#lead-modal');
  const modalForm = $('#modal-form');
  const modalTitle = $('[data-modal-title]');
  const intentTitles = {
    'Дізнатися ціну': 'Дізнатися актуальну ціну',
    'Подарунковий сертифікат': 'Замовити подарунковий сертифікат',
    'Знижка': 'Записатися зі знижкою',
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lead]');
    if (!t || !leadModal) return;
    e.preventDefault();
    resetForm(modalForm);
    const intent = t.dataset.intent || 'Запис на навчання';
    let title = intentTitles[intent] || 'Запис на навчання';
    if (/^Ціна: /.test(intent)) title = `Ціна навчання — ${intent.replace('Ціна: ', '')}`;
    if (/^Група: /.test(intent)) title = `Запис у групу: ${intent.replace('Група: ', '').toLowerCase()}`;
    modalTitle.textContent = title;
    $('[data-intent-field]', modalForm).value = intent;
    const catSel = $('[data-cat-select]', modalForm);
    if (catSel && catSel.tagName === 'SELECT') {
      const cat = t.dataset.cat;
      if (cat === 'gift') catSel.value = catSel.options[0].value;
      else if (cat) { const opt = Array.from(catSel.options).find((o) => o.value === `Категорія ${cat}`); if (opt) catSel.value = opt.value; }
    }
    // carry over the city already chosen in another form on the page
    const citySel = $('[data-city-select]', modalForm);
    const chosen = $$('[data-city-select]').map((s) => s.value).find(Boolean);
    if (citySel && (t.dataset.city || chosen)) { citySel.value = t.dataset.city || chosen; citySel.dispatchEvent(new Event('change')); }
    openDialog(leadModal);
    track('lead_form_open', { city: pageCity, intent });
    setTimeout(() => { const first = $('select:not([value=""]):invalid, input[name="name"]', modalForm); first && first.focus(); }, 60);
  });

  const phoneSheet = $('#phone-sheet');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-phones]')) { e.preventDefault(); openDialog(phoneSheet); }
  });

  /* ---------- Forms ---------- */
  // Returns the national number (10 digits, starting with 0) from any user input.
  const digitsOf = (v) => {
    const s = String(v).trim();
    let d;
    if (s.startsWith('+38')) d = s.slice(3).replace(/\D/g, '');
    else {
      d = s.replace(/\D/g, '');
      if (d.startsWith('380')) d = d.slice(2);
      else if (d.startsWith('80')) d = d.slice(1);
    }
    if (d.startsWith('00')) d = d.slice(1); // typed "0" after the pre-filled "+38 (0"
    if (d && d[0] !== '0') d = '0' + d;
    return d.slice(0, 10);
  };
  const formatPhone = (d) => {
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length >= 3) out += ') ' + d.slice(3, 6);
    if (d.length >= 6) out += '-' + d.slice(6, 8);
    if (d.length >= 8) out += '-' + d.slice(8, 10);
    return out;
  };
  $$('[data-phone]').forEach((inp) => {
    inp.addEventListener('blur', () => { if (digitsOf(inp.value).length <= 1) inp.value = ''; });
    inp.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData)?.getData('text');
      if (!text) return;
      e.preventDefault();
      inp.value = formatPhone(digitsOf(text));
      inp.dispatchEvent(new Event('input'));
    });
    inp.addEventListener('input', (e) => {
      if (e.inputType && e.inputType.startsWith('delete')) { if (!/\d/.test(inp.value.replace(/^\+38/, ''))) inp.value = ''; return; }
      inp.value = formatPhone(digitsOf(inp.value));
    });
  });

  const setError = (field, on) => {
    const wrap = field.closest('.field');
    if (!wrap) return;
    wrap.classList.toggle('is-invalid', on);
    field.setAttribute('aria-invalid', String(on));
    const err = $('.field__error', wrap);
    if (err) { err.hidden = !on; if (!err.id) err.id = field.id + '-err'; field.setAttribute('aria-describedby', err.id); }
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function resetForm(form) {
    if (!form) return;
    form.reset();
    form.classList.remove('is-loading');
    $$('.lead-success', form).forEach((n) => n.remove());
    Array.from(form.children).forEach((c) => { if (c.dataset.wasHidden === undefined) c.hidden = false; });
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
    $$('.field__error', form).forEach((e) => (e.hidden = true));
    const st = $('.lead-form__status', form); if (st) { st.textContent = ''; st.className = 'lead-form__status'; }
    const cs = $('[data-city-select]', form); if (cs) cs.dispatchEvent(new Event('change'));
  }

  $$('[data-lead-form]').forEach((form) => {
    const routes = form.dataset.routes ? JSON.parse(form.dataset.routes) : null;
    const citySel = $('[data-city-select]', form);
    const catSel = $('[data-cat-select]', form);
    const hiddenCity = $('[data-hidden-city]', form);
    Array.from(form.children).forEach((c) => { if (c.hidden) c.dataset.wasHidden = ''; });

    // network forms: filter categories by selected city
    if (routes && citySel) {
      const allOpts = catSel && catSel.tagName === 'SELECT' ? Array.from(catSel.options).map((o) => o.cloneNode(true)) : null;
      citySel.addEventListener('change', () => {
        setError(citySel, false);
        const r = routes[citySel.value];
        if (!allOpts) return;
        const cur = catSel.value;
        catSel.innerHTML = '';
        allOpts.forEach((o, i) => {
          const code = o.value.replace('Категорія ', '');
          if (i === 0 || !r || r.cats.includes(code)) catSel.appendChild(o.cloneNode(true));
        });
        catSel.value = Array.from(catSel.options).some((o) => o.value === cur) ? cur : catSel.options[0].value;
      });
    }

    $$('input[required], select[required]', form).forEach((f) => f.addEventListener('input', () => { if (f.closest('.is-invalid')) setError(f, false); }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('[name="website"]', form).value) return; // honeypot
      const name = $('[name="name"]', form);
      const phone = $('[name="phone"]', form);
      let bad = null;
      if (citySel && !citySel.value) { setError(citySel, true); bad = bad || citySel; }
      if (!name.value.trim()) { setError(name, true); bad = bad || name; } else setError(name, false);
      if (digitsOf(phone.value).length !== 10) { setError(phone, true); bad = bad || phone; } else setError(phone, false);
      if (bad) { bad.focus(); return; }

      let action = form.getAttribute('action');
      let cityName = form.dataset.cityName;
      let fallback = { tel: form.dataset.fallbackPhone, display: form.dataset.fallbackDisplay };
      if (routes && citySel) {
        const r = routes[citySel.value];
        action = r.action;
        hiddenCity.name = r.hidden;
        hiddenCity.value = r.name;
        cityName = r.name;
        fallback = r.phone;
      }
      phone.value = formatPhone(digitsOf(phone.value));
      const data = new FormData(form);
      const status = $('.lead-form__status', form);
      status.className = 'lead-form__status';
      status.textContent = '';
      form.classList.add('is-loading');

      try {
        // Preview copy (e.g. GitHub Pages): no PHP handlers there, so nothing is sent.
        if (window.IDRIVE_PREVIEW) await new Promise((r) => setTimeout(r, 600));
        else {
          const res = await fetch(action, { method: 'POST', body: data, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        }
        track('generate_lead', { city: cityName || pageCity, category: data.get('kategoria'), intent: data.get('intent') || 'Запис на навчання', form_id: form.id });
        const success = document.createElement('div');
        success.className = 'lead-success';
        success.setAttribute('role', 'status');
        success.tabIndex = -1;
        success.innerHTML = `<div class="lead-success__ico"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg></div><h3>Дякуємо, ${esc(name.value.trim())}!</h3><p>Заявку прийнято${cityName ? ` — автошкола iDrive (${esc(cityName)})` : ''}. Менеджер зателефонує вам найближчим часом.</p>${window.IDRIVE_PREVIEW ? '<p class="lead-success__demo">Демо-версія сайту: заявку не надіслано.</p>' : ''}`;
        Array.from(form.children).forEach((c) => (c.hidden = true));
        form.appendChild(success);
        success.focus();
      } catch (err) {
        status.classList.add('is-error');
        status.innerHTML = fallback && fallback.tel
          ? `Не вдалося надіслати заявку. Будь ласка, зателефонуйте нам: <a href="tel:${fallback.tel}" data-track="phone">${fallback.display}</a>`
          : 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте у філію.';
        status.focus();
      } finally {
        form.classList.remove('is-loading');
      }
    });
  });

  /* ---------- Team filter ---------- */
  $$('[data-filters]').forEach((group) => {
    const list = group.closest('section').querySelector('[data-team]');
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      $$('[data-filter]', group).forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      const f = b.dataset.filter;
      list.classList.toggle('is-collapsed', f === 'all' && list.dataset.expanded !== '1' && $$('.person', list).length > 6);
      $$('.person', list).forEach((p) => p.classList.toggle('is-hidden', f !== 'all' && !p.dataset.tags.split(' ').includes(f)));
    });
  });

  $$('[data-team-more]').forEach((b) => b.addEventListener('click', () => {
    const list = b.previousElementSibling;
    list.classList.remove('is-collapsed');
    list.dataset.expanded = '1';
    b.hidden = true;
  }));

  /* ---------- About: read more ---------- */
  $$('.about__text').forEach((box) => {
    if (box.children.length < 3) return;
    box.classList.add('is-collapsed');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link-arrow about__more';
    b.innerHTML = 'Читати повністю <svg class="ico ico--sm" aria-hidden="true"><use href="#i-chevron"/></svg>';
    box.after(b);
    b.addEventListener('click', () => { box.classList.remove('is-collapsed'); b.hidden = true; box.children[2].setAttribute('tabindex', '-1'); box.children[2].focus(); });
  });

  /* ---------- Carousel ---------- */
  $$('[data-carousel]').forEach((car) => {
    const track = $('.carousel__track', car);
    const section = car.closest('section');
    const prev = $('[data-carousel-prev]', section);
    const next = $('[data-carousel-next]', section);
    const step = () => { const it = $('.carousel__item', track); return it ? it.getBoundingClientRect().width + 16 : 300; };
    const update = () => {
      if (!prev) return;
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });
    update();
  });

  /* ---------- Video (loads only on click) ---------- */
  $$('[data-video]').forEach((box) => {
    $('.video__play', box).addEventListener('click', () => {
      const v = document.createElement('video');
      v.src = box.dataset.src; v.controls = true; v.autoplay = true; v.playsInline = true;
      box.innerHTML = ''; box.appendChild(v); v.focus();
      track('video_play', { city: pageCity });
    });
  });

  /* ---------- Mobile CTA bar ---------- */
  const bar = $('[data-mobile-bar]');
  const hero = $('.hero');
  const finalCta = $('[data-final-cta]');
  if (bar && 'IntersectionObserver' in window) {
    let pastHero = false, atFinal = false;
    const upd = () => bar.classList.toggle('is-visible', pastHero && !atFinal);
    hero && new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting; upd(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
    finalCta && new IntersectionObserver(([en]) => { atFinal = en.isIntersecting; upd(); }, { threshold: 0.15 }).observe(finalCta);
  }

  /* ---------- Reveal on scroll ---------- */
  const revealSel = '.section-head, .cat-card, .benefit, .step, .trio > *, .group, .person, .city-row, .offer-discount, .offer-cert, .faq__item, .price-table__row, .big-stat, .pay-card, .includes, .why__media, .about__text, .help-card, .facts li, .office';
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$(revealSel).forEach((el) => {
      if (el.closest('.hero') && !el.closest('.facts')) return;
      const sibs = Array.from(el.parentElement.children).filter((c) => c.matches(revealSel));
      const i = sibs.indexOf(el);
      el.style.setProperty('--d', `${Math.min(i, 6) * 0.06}s`);
      el.setAttribute('data-reveal', '');
      io.observe(el);
    });
  }
})();
