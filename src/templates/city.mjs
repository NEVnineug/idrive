import { icon } from './icons.mjs';
import { head, header, footer, overlays, end } from './layout.mjs';
import { esc, img, eyebrow, sectionHead, leadBtn, leadForm, faqList, mapsUrl } from './components.mjs';
import { home, partner, SITE_URL, categoryInfo } from '../data/site.mjs';
import { journey, offersBlock, galleryBlock, examDiiaBlock, paymentBlock } from './shared.mjs';

const transLabel = { mech: 'Механіка', auto: 'Автомат', both: 'Механіка та автомат' };

export function renderCity(city, { cities }) {
  const faq = city.faq || home.faq;
  const path = `/${city.slug}/`;
  const examIncluded = city.prices.rows.some((r) => r.includes.some((t) => t.includes('сервісному центрі')));
  const office = city.offices[0];
  const hasTeam = city.team && city.team.people.length;

  const nav = [
    { href: '#categories', label: 'Категорії' },
    { href: '#prices', label: 'Ціни' },
    ...(city.groups ? [{ href: '#groups', label: 'Розклад' }] : []),
    { href: '#steps', label: 'Навчання' },
    ...(hasTeam ? [{ href: '#team', label: 'Інструктори' }] : []),
    { href: '#faq', label: 'Питання' },
    { href: '#contacts', label: 'Контакти' },
  ];

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'DrivingSchool',
      name: `Автошкола iDrive ${city.loc}`, url: SITE_URL + path,
      image: SITE_URL + '/assets/img/' + city.hero.image, logo: SITE_URL + '/assets/img/brand/logo.png',
      telephone: city.phones.map((p) => p.tel), email: city.email,
      ...(office ? { address: city.offices.map((o) => ({ '@type': 'PostalAddress', streetAddress: o.address.replace(/^м\. [^,]+, /, ''), addressLocality: city.name, addressCountry: 'UA' })) } : {}),
      areaServed: city.name,
      parentOrganization: { '@type': 'Organization', name: 'Мережа автошкіл iDrive', url: SITE_URL + '/' },
      sameAs: Object.values(city.socials),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Мережа автошкіл iDrive', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: `Автошкола ${city.name}`, item: SITE_URL + path },
      ],
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];

  const catChips = [...new Set(city.categories)].map((c) => `<span class="chip">${c}</span>`).join('');

  return `${head({ title: city.title, description: city.description, path, jsonld, extraGa: city.extraGa })}
<body class="page-city page-${city.slug}">
${header({ sub: `Автошкола · ${city.name}`, homeHref: path, nav, phones: city.phones, cities, currentSlug: city.slug, citySwitchLabel: city.name })}
<main id="main">
  <nav class="crumbs container" aria-label="Хлібні крихти"><a href="/">Мережа автошкіл iDrive</a>${icon('chevron-r', 'ico--xs')}<span aria-current="page">${city.name}</span></nav>

  <!-- HERO -->
  <section class="hero hero--city" aria-labelledby="hero-title">
    <div class="container hero__grid">
      <div class="hero__content">
        ${eyebrow(office ? `м. ${city.name} · ${office.street}` : `м. ${city.name} · онлайн-теорія ПДР`)}
        <h1 class="hero__title hero__title--city" id="hero-title">${city.hero.h1}</h1>
        <p class="hero__lead">${city.hero.lead}</p>
        <div class="hero__chips" aria-label="Категорії навчання">${catChips}</div>
        <div class="hero__actions">
          ${leadBtn('Записатися на навчання', { cls: 'btn--primary btn--lg', intent: 'Запис на навчання' })}
          <a class="hero__phone" href="tel:${city.phones[0].tel}" data-track="phone"><span class="hero__phone-ico">${icon('phone')}</span><span><small>Або зателефонуйте</small>${city.phones[0].display}</span></a>
        </div>
      </div>
      <div class="hero__media">
        <figure class="hero-photo">${img(city.hero.image, city.hero.alt, { w: 1200, h: 800, eager: true })}</figure>
        <div class="stat-badge stat-badge--city">
          <span class="stat-badge__num">90%<sup>+</sup></span>
          <span class="stat-badge__text">учнів складають іспит з першої спроби</span>
        </div>
      </div>
    </div>
    <div class="container">
      <ul class="facts facts--city">
        <li>${icon('pin')}<div><strong>${office ? office.street : 'Онлайн-навчання'}</strong><span>${office ? (city.offices.length > 1 ? `та ще ${city.offices.length - 1} офіс · ` : '') + (office.landmark.split(',')[0]) : 'теорія ПДР онлайн, практика з інструктором'}</span></div></li>
        <li>${icon('cap')}<div><strong>Категорії ${city.categories.length > 3 ? city.categories.slice(0, 9).join(', ') : city.categories.join(', ')}</strong><span>${city.categories.length === 1 ? 'механіка та автомат' : 'від мототранспорту до автобусів'}</span></div></li>
        <li>${icon('calendar')}<div><strong>Онлайн та офлайн</strong><span>${city.groups ? 'ранкові, вечірні групи, вихідного дня' : 'денні та вечірні групи'}</span></div></li>
        <li>${icon('wallet')}<div><strong>Оплата частинами</strong><span>${city.payment.first ? 'перший внесок 1000 грн' : 'зручним для вас способом'}</span></div></li>
      </ul>
    </div>
  </section>

  <!-- WHY -->
  <section class="section" id="why" aria-labelledby="why-title">
    <div class="container why why--city">
      <div class="why__content">
        ${sectionHead({ kicker: 'Чому iDrive', title: `Чому обирають автошколу iDrive ${city.loc}`, id: 'why-title' })}
        <ul class="benefits">
          ${city.benefits.map((b) => `<li class="benefit"><span class="benefit__ico">${icon(b.icon)}</span><div><h3 class="benefit__title">${b.title}</h3><p>${b.text}</p></div></li>`).join('')}
        </ul>
      </div>
      <div class="why__media">
        <figure class="why__photo">${img(city.about.image, `Навчальний автомобіль автошколи iDrive ${city.loc}`, { w: 450, h: 600 })}</figure>
        <figure class="why__photo why__photo--small">${img(city.gallery[3] || city.gallery[0], `Навчальний клас автошколи iDrive ${city.loc}`, { w: 670, h: 500 })}</figure>
      </div>
    </div>
  </section>

  <!-- CATEGORIES -->
  <section class="section section--soft" id="categories" aria-labelledby="cat-title">
    <div class="container">
      ${sectionHead({ kicker: 'Категорії', title: 'Категорії водійських посвідчень', id: 'cat-title', lead: city.categoryCards.length > 1 ? `Автошкола iDrive ${city.loc} навчає за кількома категоріями — оберіть потрібну та залиште заявку.` : `Автошкола iDrive ${city.loc} проводить підготовку водіїв категорії B.` })}
      <div class="cat-grid cat-grid--${city.categoryCards.length}">
        ${[...city.categoryCards].sort((a, b) => (b.codes.includes('B') ? 1 : 0) - (a.codes.includes('B') ? 1 : 0)).map((g, i) => `
        <article class="cat-card${i === 0 && city.categoryCards.length !== 2 ? ' cat-card--feature' : ''}">
          <div class="cat-card__media">${img(g.image, `Категорія ${g.title}: ${g.kind.toLowerCase()}`, { w: 510, h: 560 })}</div>
          <div class="cat-card__body">
            <p class="cat-card__kind">${g.kind}</p>
            <h3 class="cat-card__title">Категорія ${g.title}</h3>
            <p class="cat-card__text">${g.text}</p>
            <dl class="cat-card__meta"><div><dt>Вік</dt><dd>${[...new Set(g.codes.map((c) => categoryInfo[c].age))].map((a) => `з ${a}`).join(' / ')} ${g.codes.some((c) => categoryInfo[c].age === 21) ? 'року' : 'років'}</dd></div></dl>
            ${leadBtn('Записатися', { cat: g.codes.find((c) => city.categories.includes(c)) || g.codes[0], cls: 'btn--ghost btn--sm', intent: `Запис: категорія ${g.title}` })}
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>

  ${city.groups ? `
  <!-- GROUPS -->
  <section class="section" id="groups" aria-labelledby="groups-title">
    <div class="container">
      ${sectionHead({ kicker: 'Розклад', title: 'Оберіть групу під свій графік', id: 'groups-title', lead: 'Теоретичний курс проходить у групах — вранці, ввечері, у вихідні або онлайн.' })}
      <ul class="groups">
        ${city.groups.map((g) => `
        <li class="group">
          <h3 class="group__title">${g.title}</h3>
          ${g.text ? `<p class="group__text">${g.text}</p>` : ''}
          <dl class="group__meta">
            <div><dt>${icon('calendar', 'ico--sm')}Дні</dt><dd>${g.days}</dd></div>
            <div><dt>${icon('clock', 'ico--sm')}Тривалість</dt><dd>${g.duration}</dd></div>
          </dl>
          <button class="group__btn" type="button" data-lead data-intent="Група: ${esc(g.title)}" aria-haspopup="dialog">Записатися в групу ${icon('arrow', 'ico--sm')}</button>
        </li>`).join('')}
      </ul>
    </div>
  </section>` : ''}

  ${paymentBlock({ mode: 'city', city })}

  ${journey({ cityLoc: city.loc, examText: examIncluded ? 'Організуємо іспит у сервісному центрі МВС у складі групи. Отримане посвідчення автоматично з’явиться в «Дії».' : 'Програма готує до теоретичного та практичного іспитів у сервісному центрі МВС. Посвідчення автоматично з’явиться в «Дії».' })}

  <section class="section section--tight" aria-label="Документи, Дія та пробний іспит">
    <div class="container">${examDiiaBlock({ docs: city.docs, diia: city.diia, exam: city.exam })}</div>
  </section>

  ${hasTeam ? `
  <!-- TEAM -->
  <section class="section section--soft" id="team" aria-labelledby="team-title">
    <div class="container">
      <div class="team-head">
        ${sectionHead({ kicker: 'Команда', title: 'Викладачі та інструктори', id: 'team-title', lead: city.team.intro })}
        <div class="filters" role="group" aria-label="Фільтр команди" data-filters>
          <button type="button" class="filter is-active" data-filter="all" aria-pressed="true">Усі <span>${city.team.people.length}</span></button>
          ${city.team.people.some((p) => p.trans === 'mech' || p.trans === 'both') ? `<button type="button" class="filter" data-filter="mech" aria-pressed="false">Механіка</button>` : ''}
          ${city.team.people.some((p) => p.trans === 'auto' || p.trans === 'both') ? `<button type="button" class="filter" data-filter="auto" aria-pressed="false">Автомат</button>` : ''}
          ${city.team.people.some((p) => !p.trans) ? `<button type="button" class="filter" data-filter="teach" aria-pressed="false">Викладачі</button>` : ''}
        </div>
      </div>
      <ul class="team${city.team.people.length > 6 ? ' is-collapsed' : ''}${city.team.people.length > 10 ? ' team--many' : ''}" data-team>
        ${city.team.people.map((p) => `
        <li class="person" data-tags="${p.trans === 'both' ? 'mech auto' : p.trans || 'teach'}">
          <div class="person__photo">${img(p.photo, `${p.name}, ${p.role.toLowerCase()}${p.car ? ', ' + p.car : ''}`, { w: 375, h: 400 })}${p.trans ? `<span class="person__tag person__tag--${p.trans}">${transLabel[p.trans]}</span>` : ''}</div>
          <h3 class="person__name">${p.name}</h3>
          <p class="person__role">${p.role}${p.car ? `<span>${icon('car', 'ico--xs')}${p.car}</span>` : ''}</p>
        </li>`).join('')}
      </ul>
      ${city.team.people.length > 6 ? `<button class="btn btn--ghost team-more" type="button" data-team-more><span>Показати всю команду (${city.team.people.length})</span>${icon('chevron', 'btn__ico')}</button>` : ''}
    </div>
  </section>` : ''}

  ${offersBlock({ intro: city.discounts.intro, items: city.discounts.items, image: city.discounts.image, certificate: city.certificate })}

  ${city.video ? `
  <!-- VIDEO -->
  <section class="section section--dark video-sec" aria-labelledby="video-title">
    <div class="container video-sec__grid">
      <div>
        ${sectionHead({ kicker: 'Відео', title: city.video.title, id: 'video-title', lead: city.video.text, cls: 'section-head--light' })}
      </div>
      <div class="video" data-video data-src="${city.video.src}">
        ${img(city.fleetImage || 'common/fleet.webp', 'Автопарк автошколи iDrive — обкладинка відео', { w: 1200, h: 594 })}
        <button class="video__play" type="button" aria-label="Відтворити відео про iDrive">${icon('play')}</button>
      </div>
    </div>
  </section>` : ''}

  ${galleryBlock({ text: city.fleet, images: [city.fleetImage || 'common/fleet.webp', ...city.gallery] })}

  <!-- ABOUT -->
  <section class="section section--soft" id="about" aria-labelledby="about-title">
    <div class="container about">
      <div class="about__head">
        ${sectionHead({ kicker: 'Про автошколу', title: city.about.title, id: 'about-title' })}
        <div class="big-stat"><span class="big-stat__num">90%<sup>+</sup></span><p>учнів складають іспит з першого разу</p></div>
      </div>
      <div class="about__text prose">${city.about.paragraphs.map((p) => `<p>${p}</p>`).join('')}</div>
    </div>
  </section>

  <!-- FAQ -->
  <section class="section" id="faq" aria-labelledby="faq-title">
    <div class="container faq-wrap">
      <div class="faq-wrap__aside">
        ${sectionHead({ kicker: 'Питання', title: 'Питання, які виникають найчастіше', id: 'faq-title' })}
        <div class="help-card">
          <p class="help-card__title">Не знайшли відповідь?</p>
          <p>Зателефонуйте або напишіть нам — фахівці автошколи із задоволенням допоможуть.</p>
          ${city.phones.map((p) => `<a class="help-card__phone" href="tel:${p.tel}" data-track="phone">${icon('phone', 'ico--sm')}${p.display}</a>`).join('')}
          <a class="help-card__mail" href="mailto:${city.email}">${icon('mail', 'ico--sm')}${city.email}</a>
        </div>
      </div>
      ${faqList(faq, 'faq')}
    </div>
  </section>

  <!-- CONTACTS + CTA -->
  <section class="section cta-final" id="contacts" aria-labelledby="contacts-title" data-final-cta>
    <div class="container cta-final__grid">
      <div class="contacts">
        ${eyebrow('Контакти', 'eyebrow--light')}
        <h2 class="h2" id="contacts-title">Автошкола iDrive ${city.loc}</h2>
        ${city.offices.length ? `<ul class="offices">
          ${city.offices.map((o) => `
          <li class="office">
            <p class="office__title">${o.title}</p>
            <p class="office__addr">${o.address}</p>
            ${o.landmark ? `<p class="office__mark"><span>Орієнтир:</span> ${o.landmark}</p>` : ''}
            <a class="link-arrow link-arrow--light" href="${o.map || mapsUrl(o.address)}" target="_blank" rel="noopener">Прокласти маршрут ${icon('arrow-ur', 'ico--sm')}</a>
          </li>`).join('')}
        </ul>` : `<p class="contacts__online">Теоретичний курс ПДР — онлайн. Деталі щодо практичних занять та груп уточнюйте за телефоном.</p>`}
        <ul class="contact-lines">
          ${city.phones.map((p) => `<li>${icon('phone')}<a href="tel:${p.tel}" data-track="phone">${p.display}</a>${p.label ? `<small>${p.label}</small>` : ''}</li>`).join('')}
          <li>${icon('mail')}<a href="mailto:${city.email}">${city.email}</a></li>
          ${city.hours ? `<li>${icon('clock')}<span>${city.hours}</span></li>` : ''}
        </ul>
        ${city.messengers ? `<div class="messengers"><a class="btn btn--outline-light btn--sm" href="${city.messengers.viber}" data-track="messenger">${icon('viber', 'btn__ico')}<span>Viber</span></a><a class="btn btn--outline-light btn--sm" href="${city.messengers.telegram}" target="_blank" rel="noopener" data-track="messenger">${icon('telegram', 'btn__ico')}<span>Telegram</span></a></div>` : ''}
      </div>
      ${leadForm({ id: 'final-form', mode: 'city', city, dark: true, title: 'Запис на навчання', sub: 'Залиште контакти — ми зателефонуємо, назвемо ціну та підберемо групу.' })}
    </div>
    ${city.map ? `<div class="container"><a class="map-card" href="${city.offices[0].map || mapsUrl(city.offices[0].address)}" target="_blank" rel="noopener" aria-label="Відкрити мапу: ${esc(city.offices.map((o) => o.street).join(', '))}">${img(city.map, `Розташування автошколи iDrive ${city.loc} на мапі`, { w: 1400, h: 520 })}<span class="map-card__btn">${icon('pin', 'ico--sm')}Відкрити в Google Maps</span></a></div>` : ''}
  </section>

  <!-- OTHER CITIES -->
  <section class="section section--tight other-cities" aria-labelledby="other-title">
    <div class="container">
      <h2 class="h3" id="other-title">Інші філії мережі iDrive</h2>
      <ul class="pill-links">
        ${cities.filter((c) => c.slug !== city.slug).map((c) => `<li><a href="/${c.slug}/">${c.name}${icon('arrow', 'ico--xs')}</a></li>`).join('')}
        <li><a href="${partner.url}" target="_blank" rel="noopener">Хмельницький · ${partner.name}${icon('arrow-ur', 'ico--xs')}</a></li>
      </ul>
    </div>
  </section>
</main>
${footer({ cities, socials: city.socials, city })}
${overlays({ mode: 'city', city, cities })}
${end}`;
}
