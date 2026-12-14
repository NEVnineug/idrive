import { icon } from './icons.mjs';
import { img, eyebrow, sectionHead, btn, leadBtn, docsList } from './components.mjs';
import { examUrl, categoryInfo } from '../data/site.mjs';

export const defaultDocs = [
  { title: 'Копії сторінок паспорта', text: 'Паспорт-книжка: 1, 2 та 11 сторінки. ID-картка: обидві сторони та прописка.' },
  { title: 'ІПН та 2 фото 3×4 см', text: 'Ксерокопія ідентифікаційного коду та дві фотографії розміром 3×4 см.' },
  { title: 'Медична довідка водія', text: 'Медична довідка за формою 083/о.' },
];

/** Dark section: path from application to driver's licence */
export function journey({ examText, cityLoc }) {
  const steps = [
    { icon: 'phone', title: 'Заявка', text: `Залиште заявку або зателефонуйте${cityLoc ? '' : ' у філію'}. Менеджер розповість про ціни та підбере групу.` },
    { icon: 'file', title: 'Документи', text: 'Копії паспорта та ІПН, 2 фото 3×4 см і медична довідка форми 083/о.' },
    { icon: 'book', title: 'Теорія ПДР', text: 'Онлайн або в класі з наочними матеріалами. Зустрічі з психологами, медиками й поліцією.' },
    { icon: 'steering', title: 'Практика водіння', text: 'З інструктором на авто з дублюючими педалями: механіка, автомат або обидва.' },
    { icon: 'cap', title: 'Внутрішні іспити', text: 'Перевірка знань в автошколі та свідоцтво про закінчення навчання.' },
    { icon: 'shield', title: 'Іспит у ТСЦ МВС', text: examText },
  ];
  return `
  <section class="section section--dark journey" id="steps" aria-labelledby="steps-title">
    <div class="container">
      <div class="journey__head">
        ${sectionHead({ kicker: 'Як проходить навчання', title: 'Шість кроків від заявки до посвідчення', id: 'steps-title', cls: 'section-head--light' })}
        ${leadBtn('Зробити перший крок', { intent: 'Запис на навчання' })}
      </div>
      <ol class="steps">
        ${steps.map((s, i) => `
        <li class="step">
          <span class="step__num">${String(i + 1).padStart(2, '0')}</span>
          <span class="step__ico">${icon(s.icon)}</span>
          <h3 class="step__title">${s.title}</h3>
          <p class="step__text">${s.text}</p>
        </li>`).join('')}
      </ol>
    </div>
  </section>`;
}

/** Documents + Diia + online exam */
export function examDiiaBlock({ docs, diia, exam }) {
  return `
  <div class="trio">
    <article class="trio__docs">
      ${eyebrow('Документи для вступу')}
      <h3 class="h3">Що підготувати до першого заняття</h3>
      ${docsList(docs || defaultDocs)}
    </article>
    <article class="trio__card trio__card--diia">
      <div class="trio__img">${img('common/dia.webp', 'Посвідчення водія в застосунку «Дія» на смартфоні', { w: 720, h: 600 })}</div>
      <h3 class="h3">Посвідчення водія в «Дії»</h3>
      <p>${diia || 'Щойно ви отримаєте документ, він автоматично з’явиться в застосунку «Дія» на смартфоні без вашого втручання.'}</p>
    </article>
    <article class="trio__card trio__card--exam">
      <div class="trio__img">${img('common/exam-online.webp', 'Онлайн-тести ПДР для підготовки до іспиту в ТСЦ МВС', { w: 720, h: 585 })}</div>
      <h3 class="h3">Пробний іспит онлайн</h3>
      <p>${exam || 'Спробуйте свої сили: пройдіть пробні тести для успішного складання іспиту.'}</p>
      <a class="link-arrow" href="${examUrl}" target="_blank" rel="noopener">Пройти тест на pdr.infotech.gov.ua ${icon('arrow-ur', 'ico--sm')}</a>
    </article>
  </div>`;
}

const includesDefault = ['Лекції та практика водіння', 'Тести та внутрішні іспити', 'Свідоцтво про закінчення автошколи', 'Організація іспиту в сервісному центрі МВС'];

/** Prices & payment. rows: city price rows (optional) */
export function paymentBlock({ mode, city }) {
  const isNet = mode === 'network';
  const pay = isNet ? { first: true, methods: 'картка, розрахунковий рахунок або готівка' } : city.payment;
  const rows = isNet ? null : city.prices.rows;

  const sameInc = rows && rows.every((r) => r.includes.join('|') === rows[0].includes.join('|'));
  const table = rows ? `
    ${sameInc ? `<div class="price-inc"><span class="price-inc__label">У вартість ${rows.length > 1 ? 'кожної категорії ' : ''}входить:</span>${rows[0].includes.map((t) => `<span class="price-inc__item">${icon('check', 'ico--sm')}${t}</span>`).join('')}</div>` : ''}
    <div class="price-table${sameInc ? ' price-table--compact' : ''}" role="table" aria-label="Умови навчання за категоріями">
      <div class="price-table__row price-table__row--head" role="row">
        <span role="columnheader">Категорія</span><span role="columnheader">Мін. вік</span><span role="columnheader">Термін навчання</span>${sameInc ? '' : '<span role="columnheader">Що входить</span>'}<span role="columnheader">Вартість</span>
      </div>
      ${rows.map((r) => `
      <div class="price-table__row" role="row">
        <span role="cell" class="price-table__cat"><b>${r.code}</b><small>${categoryInfo[r.code].short}</small></span>
        <span role="cell" class="price-table__val" data-label="Вік">з ${r.age} ${r.age === 21 ? 'року' : 'років'}</span>
        <span role="cell" class="price-table__val" data-label="Термін">${r.duration}</span>
        ${sameInc ? '' : `<span role="cell" class="price-table__inc">${r.includes.map((t) => `<span>${icon('check', 'ico--sm')}${t}</span>`).join('')}</span>`}
        <span role="cell" class="price-table__cta">${leadBtn('Дізнатися ціну', { cat: r.code, intent: `Ціна: категорія ${r.code}`, cls: 'btn--ghost btn--sm' })}</span>
      </div>`).join('')}
    </div>` : '';

  return `
  <section class="section" id="prices" aria-labelledby="prices-title">
    <div class="container">
      <div class="prices">
        <div class="prices__main">
          ${sectionHead({
            kicker: 'Ціни та оплата',
            title: isNet ? 'Скільки коштує навчання' : (city.prices.title || `Ціни на навчання ${city.loc}`),
            id: 'prices-title',
            lead: isNet
              ? 'Вартість залежить від міста, категорії та кількості практичних занять. Діє фіксована ціна на теоретичний курс, вартість практики може змінюватися. Актуальну ціну назве менеджер вашої філії.'
              : `${city.prices.intro} Актуальну вартість менеджер назве за телефоном або у відповідь на заявку.`,
          })}
          ${city && city.discounts.promo ? `<p class="promo">${icon('percent')}<span>${city.discounts.promo}</span></p>` : ''}
          ${isNet ? `
          <div class="includes">
            <div><p class="includes__title">${icon('check')}Входить у вартість</p><ul>${includesDefault.map((t) => `<li>${t}</li>`).join('')}</ul></div>
            <div><p class="includes__title includes__title--muted">${icon('minus')}Оплачується окремо</p><ul><li>Медична довідка</li><li>Мито за посвідчення водія</li></ul></div>
          </div>
          <div class="prices__cta">${leadBtn('Дізнатися ціну у своєму місті', { intent: 'Дізнатися ціну' })}</div>` : ''}
        </div>
        <aside class="pay-card" aria-label="Умови оплати">
          <span class="pay-card__ico">${icon('wallet')}</span>
          <p class="pay-card__title">Оплата частинами</p>
          ${pay.first ? `<p class="pay-card__big">1000 <small>грн</small></p><p class="pay-card__text">перший внесок — далі поступова оплата до закінчення курсу</p>` : `<p class="pay-card__text">Можна оплатити всю суму одразу або частинами протягом навчання.</p>`}
          ${pay.methods ? `<p class="pay-card__methods"><span>Способи оплати</span>${pay.methods}</p>` : ''}
          ${!isNet && city.prices.excludes ? `<p class="pay-card__note">Медична довідка та держмито за посвідчення водія оплачуються окремо.</p>` : ''}
        </aside>
      </div>
      ${table}
    </div>
  </section>`;
}

const certText = [
  'Сертифікат на стандартний курс із теорією та практикою — чудовий вибір для новачків, які ще жодного разу не сідали за кермо.',
  'Подарунок у вигляді уроків водіння підійде тим, хто хоче вдосконалити практичні навички та довести їх до автоматизму.',
];

export function offersBlock({ intro, items, image, certificate }) {
  return `
  <section class="section section--soft" id="offers" aria-labelledby="offers-title">
    <div class="container">
      ${sectionHead({ kicker: 'Вигідні пропозиції', title: 'Знижки та подарунковий сертифікат', id: 'offers-title' })}
      <div class="offers${certificate ? '' : ' offers--single'}">
        <article class="offer-discount">
          <div class="offer-discount__body">
            <p class="offer-discount__intro">${intro}</p>
            <ul class="discounts">
              ${items.map((d) => `
              <li class="discount${d.note ? ' discount--off' : ''}">
                <span class="discount__value">${d.value}</span>
                <div><h3 class="discount__title">${d.title}${d.note ? ` <span class="badge">${d.note}</span>` : ''}</h3><p>${d.text}</p></div>
              </li>`).join('')}
            </ul>
            ${leadBtn('Записатися зі знижкою', { cls: 'btn--light', intent: 'Знижка' })}
          </div>
          <div class="offer-discount__img">${img(image, 'Учениця iDrive з посвідченням водія в навчальному авто', { w: 880, h: 610 })}</div>
        </article>
        ${certificate ? `
        <article class="offer-cert">
          <div class="offer-cert__img">${img('common/certificate.webp', 'Подарунковий сертифікат автошколи iDrive', { w: 600, h: 600 })}</div>
          <span class="offer-cert__ico">${icon('gift')}</span>
          <h3 class="h3">Подарунковий сертифікат</h3>
          ${certText.map((t) => `<p>${t}</p>`).join('')}
          ${leadBtn('Замовити сертифікат', { cls: 'btn--dark', intent: 'Подарунковий сертифікат', cat: 'gift' })}
        </article>` : ''}
      </div>
    </div>
  </section>`;
}

export function galleryBlock({ text, images, title = 'Автопарк і навчальні класи' }) {
  return `
  <section class="section" id="gallery" aria-labelledby="gallery-title">
    <div class="container">
      <div class="gallery-head">
        ${sectionHead({ kicker: 'Автопарк', title, id: 'gallery-title', lead: text })}
        <div class="carousel-nav">
          <button class="icon-btn" type="button" data-carousel-prev aria-label="Попередні фото" aria-controls="gallery-track">${icon('chevron-l')}</button>
          <button class="icon-btn" type="button" data-carousel-next aria-label="Наступні фото" aria-controls="gallery-track">${icon('chevron-r')}</button>
        </div>
      </div>
    </div>
    <div class="carousel" data-carousel>
      <ul class="carousel__track" id="gallery-track" tabindex="0" aria-label="Фотогалерея: автопарк і класи iDrive">
        ${images.map((src, i) => `<li class="carousel__item">${img(src, i % 2 ? 'Навчальний клас автошколи iDrive' : 'Автомобілі та навчання в автошколі iDrive', { w: 670, h: 500 })}</li>`).join('')}
      </ul>
    </div>
  </section>`;
}
