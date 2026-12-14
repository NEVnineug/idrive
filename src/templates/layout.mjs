import { sprite, icon } from './icons.mjs';
import { esc, leadForm, socialLinks } from './components.mjs';
import { SITE_URL, analytics, partner, examUrl } from '../data/site.mjs';

const logo = (sub) => `
  <span class="logo__mark"><img src="/assets/img/brand/logo.webp" alt="" width="40" height="40"></span>
  <span class="logo__text"><span class="logo__name">iDrive</span><span class="logo__sub">${sub}</span></span>`;

export function head({ title, description, path, ogImage = '/assets/img/common/og.jpg', jsonld = [], extraGa }) {
  const url = SITE_URL + path;
  const gaIds = [...analytics.ga, ...(extraGa ? [extraGa] : [])];
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#13171F">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Мережа автошкіл iDrive">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/brand/logo.png" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/brand/logo.png">
<link rel="preload" href="/assets/fonts/montserrat-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css?v=__V__">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script>document.documentElement.classList.add('js');window.dataLayer=window.dataLayer||[];window.IDRIVE_ANALYTICS=${JSON.stringify({ gtm: analytics.gtm, ga: gaIds })};</script>
<script src="/assets/js/main.js?v=__V__" defer></script>
</head>`;
}

/** Header. nav: [{href,label}], phones: optional list (city pages) */
export function header({ sub, homeHref = '/', nav, phones, cities, currentSlug, citySwitchLabel = 'Оберіть місто' }) {
  const cityMenu = `
    <div class="city-switch" data-dropdown>
      <button class="city-switch__btn" type="button" aria-expanded="false" aria-controls="city-menu" data-dropdown-btn>
        ${icon('pin')}<span>${citySwitchLabel}</span>${icon('chevron', 'city-switch__chev')}
      </button>
      <div class="city-switch__menu" id="city-menu" data-dropdown-menu hidden>
        <p class="city-switch__title">Філії мережі iDrive</p>
        <ul>
          ${cities.map((c) => `<li><a href="/${c.slug}/"${c.slug === currentSlug ? ' aria-current="page"' : ''}><span>${c.name}</span><small>${c.phones[0].display}</small></a></li>`).join('')}
          <li><a href="${partner.url}" target="_blank" rel="noopener"><span>Хмельницький</span><small>${partner.name} ${icon('arrow-ur', 'ico--xs')}</small></a></li>
        </ul>
        <a class="city-switch__all" href="/#cities">Усі філії на мапі ${icon('arrow', 'ico--xs')}</a>
      </div>
    </div>`;

  return `
<a class="skip" href="#main">Перейти до змісту</a>
${sprite}
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="logo" href="${homeHref}" aria-label="iDrive — ${esc(sub)}, на головну">${logo(sub)}</a>
    <nav class="nav" aria-label="Основна навігація">
      <ul>${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}</ul>
    </nav>
    <div class="site-header__actions">
      ${cityMenu}
      ${phones ? `<a class="header-phone" href="tel:${phones[0].tel}" data-track="phone">${icon('phone')}<span>${phones[0].display}</span></a>` : ''}
      <button class="btn btn--primary btn--sm header-cta" type="button" data-lead aria-haspopup="dialog"><span>Записатися</span></button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="mobile-menu" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
  <div class="mobile-menu__inner">
    <nav aria-label="Мобільна навігація"><ul class="mobile-menu__nav">${nav.map((n) => `<li><a href="${n.href}" data-close-menu>${n.label}</a></li>`).join('')}</ul></nav>
    ${phones ? `<div class="mobile-menu__phones">${phones.map((p) => `<a href="tel:${p.tel}" data-track="phone">${icon('phone')}<span>${p.display}${p.label ? `<small>${p.label}</small>` : ''}</span></a>`).join('')}</div>` : ''}
    <p class="mobile-menu__label">Філії</p>
    <ul class="mobile-menu__cities">
      ${cities.map((c) => `<li><a href="/${c.slug}/"${c.slug === currentSlug ? ' aria-current="page"' : ''}>${c.name}</a></li>`).join('')}
      <li><a href="${partner.url}" target="_blank" rel="noopener">Хмельницький ${icon('arrow-ur', 'ico--xs')}</a></li>
    </ul>
    <button class="btn btn--primary btn--block btn--lg" type="button" data-lead data-close-menu><span>Записатися на навчання</span>${icon('arrow', 'btn__ico')}</button>
  </div>
</div>`;
}

export function footer({ cities, socials, city }) {
  return `
<footer class="site-footer">
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="logo logo--light" href="/" aria-label="Мережа автошкіл iDrive, на головну">${logo('Мережа автошкіл')}</a>
        <p>Професійна підготовка водіїв в українських містах: від теорії до посвідчення водія.</p>
        ${socialLinks(socials, 'socials--dark')}
      </div>
      <div class="site-footer__col site-footer__col--cities">
        <p class="site-footer__title">Філії</p>
        <ul class="footer-cities">
          ${cities.map((c) => `<li><a href="/${c.slug}/">${c.name}</a><a class="footer-cities__tel" href="tel:${c.phones[0].tel}" data-track="phone">${c.phones[0].display}</a></li>`).join('')}
          <li><a href="${partner.url}" target="_blank" rel="noopener">Хмельницький</a><span class="footer-cities__tel">партнер — ${partner.name}</span></li>
        </ul>
      </div>
      <div class="site-footer__col">
        <p class="site-footer__title">Корисне</p>
        <ul class="footer-links">
          <li><a href="${city ? '#prices' : '/#prices'}">Ціни та оплата</a></li>
          <li><a href="${city ? '#categories' : '/#categories'}">Категорії</a></li>
          <li><a href="${city ? '#steps' : '/#steps'}">Документи для вступу</a></li>
          <li><a href="${city ? '#faq' : '/#faq'}">Питання та відповіді</a></li>
          <li><a href="${examUrl}" target="_blank" rel="noopener">Пробний іспит ПДР онлайн ${icon('arrow-ur', 'ico--xs')}</a></li>
        </ul>
        ${city ? `<p class="site-footer__title site-footer__title--mt">Контакти</p>
        <ul class="footer-links">
          ${city.phones.map((p) => `<li><a href="tel:${p.tel}" data-track="phone">${p.display}</a></li>`).join('')}
          <li><a href="mailto:${city.email}">${city.email}</a></li>
        </ul>` : ''}
      </div>
    </div>
    <div class="site-footer__bottom">
      <p>${city ? `Автошкола iDrive ${city.loc}` : 'Мережа автошкіл iDrive'} © 2021–2026. Всі права захищені.</p>
      <a href="#main" class="to-top">Нагору ${icon('arrow', 'ico--xs ico--up')}</a>
    </div>
  </div>
</footer>`;
}

/** Modal with lead form + mobile CTA bar + phone sheet */
export function overlays({ mode, city, cities }) {
  const phones = mode === 'network'
    ? cities.map((c) => ({ ...c.phones[0], label: c.name }))
    : city.phones.map((p) => ({ ...p, label: p.label || city.name }));
  const singlePhone = mode !== 'network' && city.phones.length === 1;
  return `
<dialog class="modal" id="lead-modal" aria-labelledby="lead-modal-title" data-modal>
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-modal-close>${icon('x')}</button>
    <div class="modal__head">
      <p class="eyebrow"><span class="slash" aria-hidden="true"></span>${mode === 'network' ? 'Мережа автошкіл iDrive' : `iDrive ${city.loc}`}</p>
      <h2 class="modal__title" id="lead-modal-title" data-modal-title>Запис на навчання</h2>
      <p class="modal__sub" data-modal-sub>Залиште контакти — менеджер ${mode === 'network' ? 'філії' : 'автошколи'} зателефонує, відповість на питання та допоможе обрати групу.</p>
    </div>
    ${leadForm({ id: 'modal-form', mode, city, cities })}
  </div>
</dialog>

<dialog class="modal modal--sheet" id="phone-sheet" aria-labelledby="phone-sheet-title" data-modal>
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-modal-close>${icon('x')}</button>
    <h2 class="modal__title" id="phone-sheet-title">${mode === 'network' ? 'Зателефонуйте у свою філію' : 'Зателефонуйте нам'}</h2>
    <ul class="phone-list">
      ${phones.map((p) => `<li><a href="tel:${p.tel}" data-track="phone"><span class="phone-list__city">${p.label}</span><span class="phone-list__num">${p.display}</span>${icon('phone')}</a></li>`).join('')}
    </ul>
  </div>
</dialog>

<div class="mobile-bar" data-mobile-bar>
  ${singlePhone
    ? `<a class="mobile-bar__call" href="tel:${city.phones[0].tel}" data-track="phone">${icon('phone')}<span>Подзвонити</span></a>`
    : `<button class="mobile-bar__call" type="button" data-open-phones>${icon('phone')}<span>Подзвонити</span></button>`}
  <button class="btn btn--primary mobile-bar__cta" type="button" data-lead aria-haspopup="dialog"><span>Записатися на навчання</span></button>
</div>`;
}

export const end = `</body>\n</html>\n`;
