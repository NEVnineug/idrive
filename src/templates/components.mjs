import { icon } from './icons.mjs';
import { categoryInfo } from '../data/site.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const img = (src, alt, { w, h, cls = '', eager = false, sizes } = {}) =>
  `<img src="/assets/img/${src}" alt="${esc(alt)}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''}${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}${sizes ? ` sizes="${sizes}"` : ''}>`;

export const eyebrow = (text, cls = '') => `<p class="eyebrow ${cls}"><span class="slash" aria-hidden="true"></span>${text}</p>`;

export const sectionHead = ({ kicker, title, lead, cls = '', id }) => `
  <header class="section-head ${cls}">
    ${kicker ? eyebrow(kicker) : ''}
    <h2 class="h2"${id ? ` id="${id}"` : ''}>${title}</h2>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
  </header>`;

export const btn = (label, { href, cls = 'btn--primary', attrs = '', iconName = 'arrow', tag } = {}) => {
  const inner = `<span>${label}</span>${iconName ? icon(iconName, 'btn__ico') : ''}`;
  if (href) return `<a class="btn ${cls}" href="${href}" ${attrs}>${inner}</a>`;
  return `<button class="btn ${cls}" type="${tag || 'button'}" ${attrs}>${inner}</button>`;
};

// Opens the lead modal. data-intent / data-cat / data-city prefill the form.
export const leadBtn = (label, { cat = '', intent = '', city = '', cls = 'btn--primary', iconName = 'arrow' } = {}) =>
  btn(label, { cls, iconName, attrs: `data-lead${cat ? ` data-cat="${cat}"` : ''}${intent ? ` data-intent="${esc(intent)}"` : ''}${city ? ` data-city="${city}"` : ''} aria-haspopup="dialog"` });

export const phoneLink = (p, cls = '') => `<a class="${cls}" href="tel:${p.tel}" data-track="phone">${p.display}</a>`;

export const catLabel = (code) => `Категорія ${code}`;

export const categoryOptions = (codes, selected = '') =>
  codes.map((c) => `<option value="${catLabel(c)}"${selected === c ? ' selected' : ''}>${catLabel(c)} — ${categoryInfo[c].short}</option>`).join('');

/**
 * Lead form.
 * mode: 'city' (fixed branch) | 'network' (city select routes to the branch handler)
 */
export function leadForm({ id, mode, city, cities, compact = false, title, sub, showCategory = true, dark = false, submitLabel = 'Записатися на навчання' }) {
  const fid = (n) => `${id}-${n}`;
  const isNet = mode === 'network';
  const action = isNet ? '/idrivemereja.php' : city.form.action;
  const hidden = isNet ? 'mereja' : city.form.hidden;
  const routes = isNet
    ? esc(JSON.stringify(Object.fromEntries(cities.map((c) => [c.slug, { action: c.form.action, hidden: c.form.hidden, name: c.name, cats: c.categories, phone: c.phones[0] }]))))
    : '';
  const cats = isNet ? ['A', 'A1', 'B', 'BE', 'C', 'C1', 'D', 'D1', 'CE'] : city.categories;

  return `
  <form class="lead-form${compact ? ' lead-form--compact' : ''}${dark ? ' lead-form--dark' : ''}" id="${id}" action="${action}" method="POST" novalidate data-lead-form
    data-city-name="${isNet ? '' : esc(city.name)}" data-fallback-phone="${isNet ? '' : city.phones[0].tel}" data-fallback-display="${isNet ? '' : esc(city.phones[0].display)}"${isNet ? ` data-routes="${routes}"` : ''}>
    ${title ? `<p class="lead-form__title">${title}</p>` : ''}
    ${sub ? `<p class="lead-form__sub">${sub}</p>` : ''}
    <input type="hidden" name="${hidden}" value="${isNet ? '' : esc(city.name)}" data-hidden-city>
    <input type="hidden" name="intent" value="" data-intent-field>
    <div class="hp" aria-hidden="true"><label for="${fid('website')}">Не заповнюйте це поле</label><input type="text" name="website" id="${fid('website')}" tabindex="-1" autocomplete="off"></div>
    <div class="lead-form__grid">
      ${isNet ? `
      <div class="field field--full">
        <label class="field__label" for="${fid('city')}">Місто</label>
        <div class="select">
          <select id="${fid('city')}" name="city" required data-city-select>
            <option value="" disabled selected>Оберіть місто навчання</option>
            ${cities.map((c) => `<option value="${c.slug}">${c.name}</option>`).join('')}
          </select>${icon('chevron', 'select__ico')}
        </div>
        <p class="field__error" id="${fid('city-err')}" hidden>Оберіть місто</p>
      </div>` : ''}
      <div class="field">
        <label class="field__label" for="${fid('name')}">Ваше ім’я</label>
        <input id="${fid('name')}" name="name" type="text" maxlength="50" autocomplete="given-name" required placeholder="Як до вас звертатися">
        <p class="field__error" hidden>Вкажіть ім’я</p>
      </div>
      <div class="field">
        <label class="field__label" for="${fid('phone')}">Телефон</label>
        <input id="${fid('phone')}" name="phone" type="tel" inputmode="tel" maxlength="25" autocomplete="tel" required placeholder="+38 (0__) ___-__-__" data-phone>
        <p class="field__error" hidden>Вкажіть номер у форматі +38 (0XX) XXX-XX-XX</p>
      </div>
      ${showCategory ? `
      <div class="field field--full">
        <label class="field__label" for="${fid('cat')}">Категорія <span class="field__opt">(необов’язково)</span></label>
        <div class="select">
          <select id="${fid('cat')}" name="kategoria" data-cat-select>
            <option value="Не визначився (консультація)">Ще не визначився — потрібна консультація</option>
            ${categoryOptions(cats, cats.length === 1 ? cats[0] : '')}
          </select>${icon('chevron', 'select__ico')}
        </div>
      </div>` : `<input type="hidden" name="kategoria" value="Не визначився (консультація)" data-cat-select>`}
    </div>
    <button class="btn btn--primary btn--block btn--lg" type="submit"><span>${submitLabel}</span>${icon('arrow', 'btn__ico')}</button>
    <p class="lead-form__legal">Надсилаючи дані, ви погоджуєтесь на їх обробку. Дані захищені та використовуються лише для зв’язку з вами.</p>
    <div class="lead-form__status" role="status" aria-live="polite" tabindex="-1"></div>
  </form>`;
}

export const faqList = (items, idPrefix) => `
  <div class="faq">
    ${items.map((f, i) => `
    <details class="faq__item"${i === 0 ? ' open' : ''}>
      <summary class="faq__q" id="${idPrefix}-${i}"><span class="faq__num">${String(i + 1).padStart(2, '0')}</span><span class="faq__text">${f.q}</span><span class="faq__toggle" aria-hidden="true">${icon('chevron')}</span></summary>
      <div class="faq__a"><p>${f.a}</p></div>
    </details>`).join('')}
  </div>`;

export const socialLinks = (s, cls = '') => `
  <ul class="socials ${cls}">
    ${[['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']]
      .filter(([k]) => s[k])
      .map(([k, label]) => `<li><a href="${s[k]}" target="_blank" rel="noopener" aria-label="iDrive в ${label}">${icon(k)}</a></li>`).join('')}
  </ul>`;

export const docsList = (docs) => {
  const icons = ['idcard', 'file', 'medical'];
  return `<ol class="docs">${docs.map((d, i) => `
    <li class="docs__item"><span class="docs__ico">${icon(icons[i] || 'file')}</span><div><h3 class="docs__title">${d.title}</h3><p>${d.text}</p></div></li>`).join('')}</ol>`;
};

export const mapsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
