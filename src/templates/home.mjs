import { icon } from './icons.mjs';
import { head, header, footer, overlays, end } from './layout.mjs';
import { esc, img, eyebrow, sectionHead, btn, leadBtn, leadForm, faqList, docsList } from './components.mjs';
import { home, categoryGroups, partner, examUrl, SITE_URL } from '../data/site.mjs';
import { journey, offersBlock, galleryBlock, examDiiaBlock, paymentBlock } from './shared.mjs';

export function renderHome({ cities }) {
  const rivne = cities.find((c) => c.slug === 'rivne');
  const nav = [
    { href: '#cities', label: 'Філії' },
    { href: '#categories', label: 'Категорії' },
    { href: '#steps', label: 'Як проходить навчання' },
    { href: '#prices', label: 'Ціни' },
    { href: '#faq', label: 'Питання' },
  ];

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'Organization', name: 'Мережа автошкіл iDrive', url: SITE_URL + '/',
      logo: SITE_URL + '/assets/img/brand/logo.png',
      sameAs: Object.values(rivne.socials),
      subOrganization: cities.map((c) => ({ '@type': 'DrivingSchool', name: `Автошкола iDrive ${c.loc}`, url: `${SITE_URL}/${c.slug}/`, telephone: c.phones[0].tel })),
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: home.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];

  const citiesFor = (codes) => cities.filter((c) => codes.some((k) => c.categories.includes(k)));

  return `${head({ title: home.title, description: home.description, path: '/', jsonld })}
<body class="page-home">
${header({ sub: 'Мережа автошкіл', nav, cities })}
<main id="main">

  <!-- HERO -->
  <section class="hero hero--home" aria-labelledby="hero-title">
    <div class="container hero__grid">
      <div class="hero__content">
        ${eyebrow('Автошколи у 7 містах України')}
        <h1 class="hero__title" id="hero-title"><span class="hero__brand">Мережа автошкіл iDrive<span class="sr-only"> — </span></span>Навчимо водити <em>впевнено</em></h1>
        <p class="hero__lead">Професійна підготовка водіїв за категоріями A1, A, B, C1, C, D1, D, CE. Теорія онлайн або в класі, практика на механіці чи автоматі, оплата частинами.</p>
        ${leadForm({ id: 'hero-form', mode: 'network', cities, compact: true, showCategory: false, submitLabel: 'Записатися' })}
      </div>
      <div class="hero__media" aria-hidden="false">
        <div class="slants">
          <figure class="slant slant--1">${img('hero/kyiv.webp', 'Навчальна Toyota iDrive на Майдані Незалежності, Київ', { w: 1200, h: 675, eager: true })}<figcaption>Київ</figcaption></figure>
          <figure class="slant slant--2">${img('hero/lviv.webp', 'Навчальна Toyota iDrive на площі Ринок, Львів', { w: 1000, h: 800, eager: true })}<figcaption>Львів</figcaption></figure>
          <figure class="slant slant--3">${img('hero/odesa.webp', 'Автопарк iDrive біля Оперного театру, Одеса', { w: 1200, h: 900 })}<figcaption>Одеса</figcaption></figure>
        </div>
        <div class="stat-badge">
          <span class="stat-badge__num">90%<sup>+</sup></span>
          <span class="stat-badge__text">учнів складають іспит з першої спроби<small>за статистикою мережі</small></span>
        </div>
      </div>
    </div>
    <div class="container">
      <ul class="facts" aria-label="Коротко про iDrive">
        <li><strong>7 міст</strong><span>Київ, Львів, Одеса, Рівне, Луцьк, Тернопіль, Чернівці</span></li>
        <li><strong>МКПП та АКПП</strong><span>навчання на механіці, автоматі або в комбінації</span></li>
        <li><strong>Онлайн та офлайн</strong><span>денні, вечірні групи та групи вихідного дня</span></li>
        <li><strong>1000 грн</strong><span>перший внесок — решту частинами протягом курсу</span></li>
      </ul>
    </div>
  </section>

  <!-- CITIES -->
  <section class="section" id="cities" aria-labelledby="cities-title">
    <div class="container cities">
      <div class="cities__aside">
        ${sectionHead({ kicker: 'Філії', title: 'Оберіть автошколу у своєму місті', id: 'cities-title', lead: 'Кожна філія має власний офіс, викладачів, інструкторів і автопарк. На сторінці міста — адреса, ціни, розклад груп та команда.' })}
        <figure class="cities__map">${img('common/network-map.webp', 'Карта мережі автошкіл iDrive в Україні', { w: 1200, h: 492 })}</figure>
      </div>
      <ol class="city-list">
        ${cities.map((c) => `
        <li class="city-row">
          <a class="city-row__link" href="/${c.slug}/" aria-label="Автошкола iDrive ${c.loc}: ${c.offices[0] ? c.offices[0].street + ', ' : ''}категорії ${c.categories.join(', ')}">
            <span class="city-row__name">${c.name}</span>
            <span class="city-row__meta">${icon('pin', 'ico--sm')}${c.offices.length ? c.offices.map((o) => o.street).join(' · ') : 'Онлайн-теорія ПДР та практика'}</span>
            <span class="city-row__cats">${[...new Set(c.categories.map((k) => k.replace(/1$/, '').replace('BE', 'B')))].map((k) => `<span class="chip chip--sm">${k}</span>`).join('')}</span>
            <span class="city-row__go">${icon('arrow')}</span>
          </a>
          <a class="city-row__tel" href="tel:${c.phones[0].tel}" data-track="phone">${icon('phone', 'ico--sm')}${c.phones[0].display}</a>
        </li>`).join('')}
        <li class="city-row city-row--partner">
          <a class="city-row__link" href="${partner.url}" target="_blank" rel="noopener">
            <span class="city-row__name">Хмельницький</span>
            <span class="city-row__meta"><img src="/assets/img/${partner.logo}" alt="" width="22" height="20" loading="lazy">Партнер мережі — ${partner.name}</span>
            <span class="city-row__cats"></span>
            <span class="city-row__go">${icon('arrow-ur')}</span>
          </a>
        </li>
      </ol>
    </div>
  </section>

  <!-- CATEGORIES -->
  <section class="section section--soft" id="categories" aria-labelledby="cat-title">
    <div class="container">
      ${sectionHead({ kicker: 'Категорії', title: 'Яке посвідчення ви хочете отримати?', id: 'cat-title', lead: 'Підготовка за різними категоріями — від мопеда до автобуса. Перелік категорій залежить від філії: нижче видно, де навчають кожній.' })}
      <div class="cat-grid">
        ${categoryGroups.map((g, i) => `
        <article class="cat-card${i === 0 ? ' cat-card--feature' : ''}">
          <div class="cat-card__media">${img(g.image, g.alt, { w: 510, h: 560 })}</div>
          <div class="cat-card__body">
            <p class="cat-card__kind">${g.kind}</p>
            <h3 class="cat-card__title">${g.title}</h3>
            <p class="cat-card__text">${g.text}</p>
            <dl class="cat-card__meta">
              <div><dt>Вік</dt><dd>${g.age}</dd></div>
              <div><dt>Де навчають</dt><dd>${citiesFor(g.codes).map((c) => `<a href="/${c.slug}/#prices">${c.name}</a>`).join(', ')}</dd></div>
            </dl>
            ${leadBtn('Записатися', { cat: g.codes[g.codes.length - 1] === 'BE' ? 'B' : g.codes[g.codes.length - 1], cls: 'btn--ghost btn--sm', intent: `Запис: ${g.title}` })}
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>

  <!-- WHY -->
  <section class="section" id="why" aria-labelledby="why-title">
    <div class="container why">
      <div class="why__media">
        <figure class="why__photo">${img('common/student-car-2.webp', 'Учениця за кермом зеленого навчального авто iDrive', { w: 450, h: 600 })}</figure>
        <figure class="why__photo why__photo--small">${img('gallery/class005.webp', 'Учні на теоретичному занятті в класі iDrive', { w: 960, h: 720 })}</figure>
      </div>
      <div class="why__content">
        ${sectionHead({ kicker: 'Чому iDrive', title: 'Навчання, яке підлаштовується під вас', id: 'why-title' })}
        <ul class="benefits">
          ${home.benefits.map((b) => `<li class="benefit"><span class="benefit__ico">${icon(b.icon)}</span><div><h3 class="benefit__title">${b.title}</h3><p>${b.text}</p></div></li>`).join('')}
        </ul>
      </div>
    </div>
  </section>

  ${journey({ examText: 'Організуємо іспит у сервісному центрі МВС у складі групи. Отримане посвідчення автоматично з’явиться в «Дії».' })}

  <section class="section section--tight" aria-label="Документи, Дія та пробний іспит">
    <div class="container">${examDiiaBlock({ docs: null })}</div>
  </section>

  ${paymentBlock({ mode: 'network' })}

  ${offersBlock({ intro: 'У мережі діє бонусна програма, щоб ви економили на навчанні. Знижки не сумуються — уточнюйте умови у своїй філії.', items: [
    { title: 'Знижка для студентів', value: '−10%', text: 'Пред’явіть студентське посвідчення та отримайте знижку 10%.' },
    { title: 'Запроси друзів', value: '−10%', text: 'Порекомендуйте знайомому нашу автошколу та отримайте знижку 10% на другу категорію водіння.' },
  ], image: 'common/discount.webp', certificate: true })}

  ${galleryBlock({ text: home.fleet, images: ['common/fleet.webp', 'gallery/klass02.webp', 'hero/odesa.webp', 'gallery/class002.webp', 'luck/fleet.webp', 'gallery/klass4.webp', 'hero/kyiv.webp', 'gallery/klass06.webp', 'gallery/class004.webp'] })}

  <!-- ABOUT -->
  <section class="section" id="about" aria-labelledby="about-title">
    <div class="container about">
      <div class="about__head">
        ${sectionHead({ kicker: 'Про мережу', title: home.about.title, id: 'about-title' })}
        <div class="big-stat"><span class="big-stat__num">90%<sup>+</sup></span><p>учнів складають іспит із першої спроби — за статистикою мережі</p></div>
      </div>
      <div class="about__text prose">
        ${home.about.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      </div>
    </div>
  </section>

  <!-- FAQ -->
  <section class="section section--soft" id="faq" aria-labelledby="faq-title">
    <div class="container faq-wrap">
      <div class="faq-wrap__aside">
        ${sectionHead({ kicker: 'Питання', title: 'Питання, які виникають найчастіше', id: 'faq-title' })}
        <div class="help-card">
          <p class="help-card__title">Не знайшли відповідь?</p>
          <p>Зателефонуйте у філію свого міста — менеджер підкаже деталі.</p>
          <button class="btn btn--dark btn--block" type="button" data-open-phones><span>Номери філій</span>${icon('phone', 'btn__ico')}</button>
        </div>
      </div>
      ${faqList(home.faq, 'faq')}
    </div>
  </section>

  <!-- FINAL CTA -->
  <section class="section cta-final" id="signup" aria-labelledby="signup-title" data-final-cta>
    <div class="container cta-final__grid">
      <div class="cta-final__text">
        ${eyebrow('Запис на навчання', 'eyebrow--light')}
        <h2 class="h2" id="signup-title">Почніть шлях до посвідчення вже цього тижня</h2>
        <p class="lead">Оберіть місто та залиште номер — менеджер філії зателефонує, назве актуальну ціну та підбере групу під ваш графік.</p>
        <ul class="ticks">
          <li>${icon('check')}Теорія онлайн або в класі</li>
          <li>${icon('check')}Практика на механіці чи автоматі</li>
          <li>${icon('check')}Оплата частинами, перший внесок 1000 грн</li>
        </ul>
      </div>
      ${leadForm({ id: 'final-form', mode: 'network', cities, dark: true })}
    </div>
  </section>
</main>
${footer({ cities, socials: rivne.socials })}
${overlays({ mode: 'network', cities })}
${end}`;
}
