import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const faqData = JSON.parse(readFileSync(join(root, 'src/data/faq.json'), 'utf8'))

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderAnswerHtml(text) {
  return String(text)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br />')}</p>`)
    .join('\n              ')
}

function renderFaqBody(data) {
  const categories = data.categories
    .map((cat, index) => {
      const toc = cat.items
        .map((item) => `<li><a href="#${item.id}">${escapeHtml(item.question)}</a></li>`)
        .join('\n            ')
      const items = cat.items
        .map(
          (item) => `<article class="faq-item" id="${item.id}">
            <h3 class="faq-item__q">${escapeHtml(item.question)}</h3>
            <div class="faq-item__a">
              ${renderAnswerHtml(item.answer)}
            </div>
            <a class="faq-item__top" href="#${cat.id}">Наверх</a>
          </article>`,
        )
        .join('\n          ')
      const active = index === 0 ? ' is-active' : ''
      return `<div class="faq-category${active}" id="${cat.id}" data-faq-category>
          <h2 class="faq-category__title">${escapeHtml(cat.title)}</h2>
          <ul class="faq-toc">
            ${toc}
          </ul>
          ${items}
        </div>`
    })
    .join('\n        ')

  return `<h1>Вопросы</h1>
        <div class="faq" data-faq>
        ${categories}
        </div>`
}

const companySidebar = [
  ['Пресс-центр', '/company/press.html'],
  ['Документы', '/company/documents.html'],
  ['Команда', '/company/team.html'],
  ['Вакансии', '/company/vacancies.html'],
  ['Партнеры', '/company/partners.html'],
  ['Контакты', '/company/contacts.html'],
]

const teamSubnav = [
  ['Управление', '/company/team-management.html'],
  ['Правовой отдел', '/company/team-legal.html'],
  ['Отдел текущих и капитальных ремонтов', '/company/team-repairs.html'],
  ['Отдел по расчетам и учету населения', '/company/team-billing.html'],
  ['Отдел технического контроля', '/company/team-tech.html'],
  ['Планово-экономический отдел', '/company/team-economy.html'],
]

const pressSubnav = [
  ['Новости ООО «ДЕЗ»', '/company/news.html'],
  ['Архив новостей', '/company/news-archive.html'],
  ['СМИ о ЖКХ', '/company/media.html'],
  ['Фотогалерея', '/company/gallery.html'],
]

const partnersSubnav = [
  ['Санитарное содержание', '/company/partners-sanitary.html'],
  ['Поставщики коммунальных услуг', '/company/partners.html'],
]

const clientsSidebar = [
  ['Мой дом', '/clients/my-home.html'],
  ['Меры соц. поддержки', '/clients/social.html'],
  ['Капитальный и текущий ремонт', '/clients/repairs.html'],
  ['Приём граждан', '/clients/reception.html'],
  ['Справочник клиента', '/clients/handbook.html'],
  ['Обратная связь', '/clients/feedback.html'],
]

const servicesSidebar = [
  ['Управление многоквартирными домами', '/services/management.html'],
  ['Жилищно-коммунальные услуги, тарифы', '/services/utilities.html'],
  ['Дополнительные услуги, тарифы', '/services/extra.html'],
  ['Платные услуги', '/services/paid.html'],
]

function assetPrefix(path) {
  const d = Math.max(0, path.split('/').filter(Boolean).length - 1)
  return d === 0 ? '' : '../'.repeat(d)
}

function renderNavLinks(items, prefix, activeHref, className) {
  return (
    items
      ?.map(([label, href]) => {
        const isActive = activeHref === href ? ' is-active' : ''
        return `<a class="${className}${isActive}" href="${prefix}${href.replace(/^\//, '')}" data-nav-path="${href}">${label}</a>`
      })
      .join('\n          ') || ''
  )
}

function shell({
  path,
  title,
  nav,
  body,
  sidebar = null,
  sidebarActive = null,
  subnav = null,
  subnavActive = null,
  panelClass = 'content-panel',
}) {
  const prefix = assetPrefix(path)
  const active = (key) => (nav === key ? ' is-active' : '')
  const side = renderNavLinks(sidebar, prefix, sidebarActive, 'sidebar__link')
  const sub = renderNavLinks(subnav, prefix, subnavActive, 'subnav__link')

  const content = sidebar
    ? `<div class="layout${subnav ? ' layout--with-subnav' : ''}">
        <aside class="sidebar">
          ${side}
        </aside>
        ${
          subnav
            ? `<aside class="subnav">
          ${sub}
        </aside>`
            : ''
        }
        <section class="${panelClass}">
          ${body}
        </section>
      </div>`
    : body

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} — ООО ДЕЗ</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=42dot+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
    <link rel="icon" type="image/png" href="${prefix}assets/logo.png" />
  </head>
  <body>
    <div class="page">
      <header class="site-header">
        <a class="site-header__brand" href="${prefix}index.html">
          <img class="site-header__logo" src="${prefix}assets/logo.png" alt="ООО ДЕЗ" />
          <div class="site-header__tagline">Управляющая компания<br />Работающая в сфере не одно десятилетие</div>
        </a>
        <div class="site-header__contacts">
          <a href="tel:+73437778484">+7 (34377) 7-84-84</a>
          <a href="mailto:OOO_dez@mail.ru">OOO_dez@mail.ru</a>
        </div>
        <form class="site-header__search" data-search data-search-base="${prefix}search.html" action="${prefix}search.html">
          <input type="search" name="q" aria-label="Поиск" />
          <button type="submit">Поиск</button>
        </form>
        <button class="burger" type="button" data-burger aria-label="Меню" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </header>

      <nav class="site-nav" data-nav>
        <div class="site-nav__inner">
          <div class="site-nav__left">
            <a class="nav-link${active('company')}" href="${prefix}company/index.html" data-nav-path="/company">Компания</a>
            <a class="nav-link${active('clients')}" href="${prefix}clients/index.html" data-nav-path="/clients">Клиентам</a>
            <a class="nav-link${active('services')}" href="${prefix}services/index.html" data-nav-path="/services">Услуги</a>
            <a class="nav-link${active('questions')}" href="${prefix}questions.html" data-nav-path="/questions.html">Вопросы</a>
          </div>
          <div class="site-nav__right">
            <a class="nav-link${active('cabinet')}" href="${prefix}cabinet.html" data-nav-path="/cabinet.html">Кабинет клиента</a>
            <a class="nav-link${active('sitemap')}" href="${prefix}sitemap.html" data-nav-path="/sitemap.html">Карта сайта</a>
          </div>
        </div>
      </nav>

      <main class="main">
        ${content}
      </main>

      <footer class="site-footer">
        <div class="site-footer__inner">
          <div>
            <strong>ООО «ДЕЗ»</strong><br />
            г. Заречный, ул. Попова, 9
          </div>
          <div>
            Диспетчерская: +7 (34377) 7-88-44<br />
            Офис: +7 (34377) 7-84-84
          </div>
          <div>Тепло, уют и забота — наша работа!</div>
        </div>
      </footer>
    </div>
    <script type="module" src="${prefix}src/js/main.js"></script>
  </body>
</html>
`
}

const pages = []

function add(path, opts) {
  pages.push({ path, ...opts })
}

add('index.html', {
  title: 'Главная',
  nav: 'home',
  body: `<section class="hero">
        <div class="hero__photo">
          <img src="assets/hero-city.jpg" alt="Город Заречный" />
        </div>
        <div class="hero__actions">
          <a class="action-btn" href="forms/meters.html">Передать показания<br />счётчиков</a>
          <a class="action-btn" href="forms/request.html">Приём заявок</a>
          <a class="action-btn" href="clients/repairs.html">Капитальный ремонт</a>
          <a class="action-btn" href="forms/payment.html">Оплата</a>
        </div>
        <aside class="hours">
          <h2 class="hours__title">Режим работы</h2>
          <div class="hours__box">
            <div class="hours__row"><div class="hours__day">ПН</div><div class="hours__time">8:00-17:15</div></div>
            <div class="hours__row"><div class="hours__day">ВТ</div><div class="hours__time">8:00-17:15</div></div>
            <div class="hours__row"><div class="hours__day">СР</div><div class="hours__time">8:00-17:15</div></div>
            <div class="hours__row"><div class="hours__day">ЧТ</div><div class="hours__time">8:00-17:15</div></div>
            <div class="hours__row"><div class="hours__day">ПТ</div><div class="hours__time">8:00-16:00</div></div>
            <div class="hours__row"><div class="hours__day">СБ<br />ВС</div><div class="hours__time">ВЫХОДНЫЕ</div></div>
            <p class="hours__note">Перерыв с 12:00-13:00</p>
          </div>
        </aside>
      </section>`,
})

add('company/index.html', {
  title: 'Компания',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: null,
  body: `<h1>О компании</h1>
          <p>Управляющая команда «ДЕЗ» — это, прежде всего, команда единомышленников, объединившая молодых специалистов и опытных квалифицированных сотрудников, работающих в сфере управления не одно десятилетие.</p>
          <p>Профессиональное управление многоквартирными домами, административно-производственными зданиями и сооружениями с прилегающей к ним территорией — основное направление деятельности нашей компании.</p>
          <p>Создание крупной управляющей компании сегодня — это не веяние моды, это скорее следствие, вызванное необходимостью привлечь профессионалов к этой сфере деятельности, возможностью применять передовое оборудование и современные информационные технологии и обеспечивать сервис на самом высоком уровне.</p>
          <p>Управляющая компания обеспечивает профессиональный подход к работе, грамотное и эффективное управление многоквартирным домом.</p>
          <p class="lead">Тепло, уют и забота — наша работа!</p>`,
})

add('company/press.html', {
  title: 'Пресс-центр',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  body: `<h1>Пресс-центр</h1>
          <p>Новости компании, публикации СМИ и фотоматериалы. Выберите раздел слева.</p>`,
})

add('company/news.html', {
  title: 'Новости',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/news.html',
  body: `<h1>Новости ООО «ДЕЗ»</h1>
          <div class="card-grid">
            <article class="card"><h3>Подготовка к отопительному сезону</h3><p>Проводятся плановые работы на сетях и оборудовании домов.</p></article>
            <article class="card"><h3>Приём показаний счётчиков</h3><p>Передайте показания через форму на сайте до 25 числа.</p></article>
            <article class="card"><h3>Конкурс «Лучший двор»</h3><p>Приглашаем жителей принять участие в городском конкурсе благоустройства.</p></article>
          </div>`,
})

add('company/media.html', {
  title: 'СМИ о ЖКХ',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/media.html',
  body: `<h1>СМИ о ЖКХ</h1>
          <p>Подборка публикаций о сфере ЖКХ и работе управляющих компаний.</p>
          <div class="list-links team-list">
            <span class="list-links__item">Обзор практики управления МКД</span>
            <span class="list-links__item">Как читать квитанцию ЖКУ</span>
            <span class="list-links__item">Капитальный ремонт: права жителей</span>
          </div>`,
})

add('company/gallery.html', {
  title: 'Фотогалерея',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/gallery.html',
  body: `<h1>Фотогалерея</h1>
          <div class="card-grid">
            <a class="card" href="../company/gallery-repair.html"><h3>Капремонт: до и после</h3><p>Результаты работ</p></a>
            <a class="card" href="../company/gallery-contest.html"><h3>Конкурсы</h3><p>Лучший дом, подъезд, двор</p></a>
          </div>
          <div class="gallery">
            <div class="gallery__item"><img src="../assets/hero-city.jpg" alt="" /></div>
            <div class="gallery__item"><img src="../assets/raw1.jpeg" alt="" /></div>
            <div class="gallery__item"><img src="../assets/raw3.jpeg" alt="" /></div>
            <div class="gallery__item"><img src="../assets/raw4.jpeg" alt="" /></div>
          </div>`,
})

add('company/gallery-repair.html', {
  title: 'Капремонт до и после',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/gallery.html',
  body: `<h1>Капремонт: до и после</h1>
          <div class="gallery">
            <div class="gallery__item"><img src="../assets/hero-city.jpg" alt="До" /></div>
            <div class="gallery__item"><img src="../assets/raw4.jpeg" alt="После" /></div>
          </div>`,
})

add('company/gallery-contest.html', {
  title: 'Конкурсы',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/gallery.html',
  body: `<h1>Конкурсы</h1>
          <div class="card-grid">
            <a class="card" href="../company/contest-house.html"><h3>Лучший дом</h3><p>Фото участников</p></a>
            <a class="card" href="../company/contest-entrance.html"><h3>Лучший подъезд</h3><p>Фото участников</p></a>
            <a class="card" href="../company/contest-yard.html"><h3>Лучший двор</h3><p>Фото участников</p></a>
          </div>`,
})

for (const [file, title] of [
  ['contest-house.html', 'Лучший дом'],
  ['contest-entrance.html', 'Лучший подъезд'],
  ['contest-yard.html', 'Лучший двор'],
]) {
  add(`company/${file}`, {
    title,
    nav: 'company',
    sidebar: companySidebar,
    sidebarActive: '/company/press.html',
    subnav: pressSubnav,
    subnavActive: '/company/gallery.html',
    body: `<h1>${title}</h1>
          <div class="gallery">
            <div class="gallery__item"><img src="../assets/hero-city.jpg" alt="" /></div>
            <div class="gallery__item"><img src="../assets/raw1.jpeg" alt="" /></div>
            <div class="gallery__item"><img src="../assets/raw3.jpeg" alt="" /></div>
          </div>`,
  })
}

add('company/news-archive.html', {
  title: 'Архив новостей',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/press.html',
  subnav: pressSubnav,
  subnavActive: '/company/news-archive.html',
  body: `<h1>Архив новостей</h1>
          <div class="list-links team-list">
            <span class="list-links__item">2024 — новости компании</span>
            <span class="list-links__item">2023 — новости компании</span>
            <span class="list-links__item">2022 — новости компании</span>
          </div>`,
})

add('company/documents.html', {
  title: 'Документы',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/documents.html',
  body: `<h1>Документы</h1>
          <p>Учредительные и раскрываемые сведения управляющей организации.</p>
          <div class="list-links team-list">
            <span class="list-links__item">Устав ООО «ДЕЗ»</span>
            <span class="list-links__item">Лицензия на управление МКД</span>
            <span class="list-links__item">Сведения о домах в управлении</span>
            <span class="list-links__item">Отчётность и тарифы</span>
          </div>`,
})

add('company/team.html', {
  title: 'Команда',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/team.html',
  subnav: teamSubnav,
  body: `<h1>Команда</h1>
          <p>Выберите отдел в списке рядом — так проще не запутаться.</p>`,
})

for (const [file, title, text] of [
  ['team-management.html', 'Управление', 'Руководство компании координирует работу отделов и взаимодействие с жителями.'],
  ['team-legal.html', 'Правовой отдел', 'Юридическое сопровождение договоров, претензионной работы и раскрытия информации.'],
  ['team-repairs.html', 'Отдел текущих и капитальных ремонтов', 'Планирование и контроль текущего и капитального ремонта общего имущества.'],
  ['team-billing.html', 'Отдел по расчетам и учету населения', 'Начисления, квитанции, сверки платежей и консультации по лицевым счетам.'],
  ['team-tech.html', 'Отдел технического контроля', 'Обходы, мониторинг инженерных систем и качество содержания домов.'],
  ['team-economy.html', 'Планово-экономический отдел', 'Тарифы, сметы, экономическое планирование и отчётность.'],
]) {
  add(`company/${file}`, {
    title,
    nav: 'company',
    sidebar: companySidebar,
    sidebarActive: '/company/team.html',
    subnav: teamSubnav,
    subnavActive: `/company/${file}`,
    body: `<h1>${title}</h1><p>${text}</p>`,
  })
}

add('company/vacancies.html', {
  title: 'Вакансии',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/vacancies.html',
  body: `<h1>Вакансии</h1>
          <div class="card-grid">
            <article class="card"><h3>Диспетчер</h3><p>Приём заявок, работа с жителями, сменный график.</p></article>
            <article class="card"><h3>Инженер</h3><p>Технический контроль состояния домов и систем.</p></article>
            <article class="card"><h3>Специалист по расчётам</h3><p>Начисления ЖКУ и работа с лицевыми счетами.</p></article>
          </div>
          <p class="form-note">Резюме: OOO_dez@mail.ru</p>`,
})

add('company/partners.html', {
  title: 'Партнеры',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/partners.html',
  subnav: partnersSubnav,
  subnavActive: '/company/partners.html',
  body: `<h1>Поставщики коммунальных услуг</h1>
          <p>Организации, с которыми сотрудничает ООО «ДЕЗ» по тепло-, водо- и электроснабжению, а также другие подрядчики.</p>
          <div class="card-grid">
            <article class="card"><h3>Ресурсоснабжающие организации</h3><p>Тепло, вода, электроэнергия</p></article>
            <article class="card"><h3>Подрядчики ремонта</h3><p>Работы по текущему и капремонту</p></article>
          </div>`,
})

add('company/partners-sanitary.html', {
  title: 'Санитарное содержание',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/partners.html',
  subnav: partnersSubnav,
  subnavActive: '/company/partners-sanitary.html',
  body: `<h1>Санитарное содержание</h1>
          <p>Информация о партнёрах по санитарному содержанию придомовых территорий и мест общего пользования.</p>`,
})

add('company/contacts.html', {
  title: 'Контакты',
  nav: 'company',
  sidebar: companySidebar,
  sidebarActive: '/company/contacts.html',
  body: `<h1>Контакты</h1>
          <p>ООО «ДЕЗ»</p>
          <p>624250, Свердловская обл., г. Заречный, ул. Попова, д. 9</p>
          <p>Офис: +7 (34377) 7-84-84</p>
          <p>Диспетчерская: +7 (34377) 7-88-44</p>
          <p>Почта: OOO_dez@mail.ru</p>
          <p>Пн–Чт 8:00–17:15, Пт 8:00–16:00, перерыв 12:00–13:00</p>`,
})

add('clients/index.html', {
  title: 'Клиентам',
  nav: 'clients',
  sidebar: clientsSidebar,
  body: `<h1>Уважаемые клиенты!</h1>
          <p>Мы рады приветствовать Вас на нашем сайте!</p>
          <p>В своей деятельности мы активно используем современные технологии, в том числе Интернет, позволяющий сделать наше общение более оперативным и удобным.</p>
          <p>Посетив наш сайт, Вы познакомитесь с нашими возможностями и специалистами, узнаете, насколько мы сможем быть Вам полезны.</p>
          <p>Работая с Вами, мы придерживаемся принципов гибкости и высокой оперативности обслуживания, предоставления безупречного качества услуг, честности и конфиденциальности.</p>`,
})

add('clients/my-home.html', {
  title: 'Мой дом',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/my-home.html',
  body: `<h1>Мой дом</h1>
          <p>Сведения о доме, подъездах и работах по содержанию.</p>
          <div class="card-grid">
            <article class="card"><h3>Паспорт дома</h3><p>Основные характеристики МКД</p></article>
            <article class="card"><h3>Работы по дому</h3><p>План текущего содержания</p></article>
            <article class="card"><h3>Объявления</h3><p><a href="../clients/announcements.html">Смотреть объявления</a></p></article>
          </div>`,
})

add('clients/announcements.html', {
  title: 'Объявления',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/my-home.html',
  body: `<h1>Объявления</h1>
          <div class="card-grid">
            <article class="card"><h3>Отключение горячей воды</h3><p>Плановые работы 15–17 числа.</p></article>
            <article class="card"><h3>Общее собрание</h3><p>Собрание собственников — по графику дома.</p></article>
          </div>`,
})

add('clients/social.html', {
  title: 'Меры соц. поддержки',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/social.html',
  body: `<h1>Меры социальной поддержки</h1>
          <p>Информация о льготах, субсидиях и компенсации расходов на ЖКУ.</p>
          <div class="list-links team-list">
            <span class="list-links__item">Субсидии на оплату ЖКУ</span>
            <span class="list-links__item">Льготные категории граждан</span>
            <span class="list-links__item">Куда обратиться за оформлением</span>
          </div>`,
})

add('clients/repairs.html', {
  title: 'Капитальный и текущий ремонт',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/repairs.html',
  body: `<h1>Капитальный и текущий ремонт</h1>
          <p>Планы работ, новости капремонта и порядок подачи предложений.</p>
          <div class="card-grid">
            <article class="card"><h3>Текущий ремонт</h3><p>Сезонные и плановые работы по содержанию</p></article>
            <article class="card"><h3>Капитальный ремонт</h3><p>Программы и сроки по домам</p></article>
            <a class="card" href="../forms/request.html"><h3>Оставить заявку</h3><p>Сообщить о неисправности</p></a>
          </div>`,
})

add('clients/reception.html', {
  title: 'Приём граждан',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/reception.html',
  body: `<h1>Приём граждан</h1>
          <p>Личный приём по адресу: г. Заречный, ул. Попова, 9.</p>
          <p>Пн–Чт 8:00–17:15, Пт 8:00–16:00, перерыв 12:00–13:00.</p>
          <p>Рекомендуем предварительно уточнить время у диспетчера.</p>`,
})

add('clients/handbook.html', {
  title: 'Справочник клиента',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/handbook.html',
  body: `<h1>Справочник клиента</h1>
          <div class="list-links team-list">
            <a href="../forms/meters.html">Как передать показания</a>
            <a href="../forms/payment.html">Как оплатить услуги</a>
            <a href="../forms/request.html">Как подать заявку</a>
            <a href="../company/contacts.html">Контакты и режим работы</a>
          </div>`,
})

add('clients/feedback.html', {
  title: 'Обратная связь',
  nav: 'clients',
  sidebar: clientsSidebar,
  sidebarActive: '/clients/feedback.html',
  body: `<h1>Обратная связь</h1>
          <form class="form" data-stub-form>
            <label>ФИО<input name="name" required placeholder="Иванов Иван Иванович" /></label>
            <label>Телефон<input name="phone" type="tel" required placeholder="+7 ..." /></label>
            <label>Сообщение<textarea name="message" rows="5" required placeholder="Ваш вопрос или обращение"></textarea></label>
            <button type="submit">Отправить</button>
            <p class="form-note" data-form-note></p>
          </form>`,
})

add('services/index.html', {
  title: 'Услуги',
  nav: 'services',
  sidebar: servicesSidebar,
  sidebarActive: '/services/management.html',
  panelClass: 'content-panel content-panel--services',
  body: `<div class="services-overview">
            <p>Профессиональное управление&nbsp;многоквартирными домами, административно-производственными зданиями и сооружениями с прилегающей к ним территорией – основное направление деятельности нашей компании.</p>
            <p>Наша компания обеспечивает&nbsp;предоставление самого полного спектра услуг по управлению и эксплуатации объектов недвижимости, что включает полный комплекс технического обслуживания инженерных систем зданий: отопления, водоснабжения, кондиционирования и вентиляции, обслуживания лифтового хозяйства, обслуживание систем коллективного теле- и радиоприема, санитарное содержание мест общего пользования, уборку прилегающих территорий, сбор и вывоз мусора, обеспечение санитарно-эпидемиологической безопасности зданий, обеспечение охраны жилых и нежилых зданий, а также организует работу с ресурсоснабжающими и эксплуатирующими организациями: обеспечивает заключение договоров, контролирует качество и количество предоставляемых услуг.</p>
            <p>В настоящее время российский рынок недвижимости выходит на качественно новый уровень. Сложившиеся годами образы некомпетентных сантехников или электриков безвозвратно уходят в прошлое, на смену им приходят высокооплачиваемые профессионалы своего дела.</p>
          </div>`,
})

add('services/management.html', {
  title: 'Управление МКД',
  nav: 'services',
  sidebar: servicesSidebar,
  sidebarActive: '/services/management.html',
  body: `<div class="service-article">
            <h1>Управление многоквартирными домами</h1>
            <p>Профессиональное управление многоквартирными домами, административно-производственными зданиями и сооружениями с прилегающей к ним территорией — основное направление деятельности нашей компании.</p>
            <p>Наша компания обеспечивает предоставление самого полного спектра услуг по управлению и эксплуатации объектов недвижимости, что включает полный комплекс технического обслуживания инженерных систем зданий: отопления, водоснабжения, кондиционирования и вентиляции, обслуживания лифтового хозяйства, обслуживание систем коллективного теле- и радиоприема, санитарное содержание мест общего пользования, уборку прилегающих территорий, сбор и вывоз мусора, обеспечение санитарно-эпидемиологической безопасности зданий, обеспечение охраны жилых и нежилых зданий, а также организует работу с ресурсоснабжающими и эксплуатирующими организациями: обеспечивает заключение договоров, контролирует качество и количество предоставляемых услуг.</p>
            <p>В настоящее время российский рынок недвижимости выходит на качественно новый уровень. Сложившиеся годами образы некомпетентных сантехников или электриков безвозвратно уходят в прошлое, на смену им приходят высокооплачиваемые профессионалы своего дела.</p>

            <div class="service-article__docs">
              <p class="service-article__docs-title">Документы</p>
              <div class="list-links team-list">
                <span class="list-links__item">Проект решения собрания собственников</span>
                <span class="list-links__item">Перечень работ и услуг по содержанию и ремонту общего имущества в МКД</span>
                <span class="list-links__item">Проект договора управления многоквартирным домом</span>
              </div>
            </div>

            <h2>Управляющая компания «ДЕЗ» выполняет:</h2>

            <h3>1. Управление многоквартирным домом</h3>
            <ul>
              <li>стоимостное управление, направленное на долгосрочную сохранность конструкций и инженерных систем дома;</li>
              <li>хранение и ведение технической документации на здания, инженерные сооружения МКД, элементы благоустройства, зелёные насаждения, дороги и тротуары;</li>
              <li>правовое сопровождение: защита интересов собственников по объёму и качеству коммунальных услуг, взаимодействие с юридическими лицами, согласование перепланировок и переустройств;</li>
              <li>представление интересов собственников в отношениях с третьими лицами, в том числе органами власти и управления;</li>
              <li>обеспечение работы паспортного стола, регистрационный учёт, выдача справок и выписок;</li>
              <li>организация расчётов с населением: определение размера и начисление платы за ЖКУ и иные услуги с учётом льгот; формирование баз данных по расчётам и расходам на содержание и ремонт общего имущества;</li>
              <li>заключение договоров с ресурсоснабжающими и эксплуатирующими организациями, контроль качества предоставляемых услуг;</li>
              <li>организация расчётов с исполнителями услуг.</li>
            </ul>

            <h3>2. Содержание и эксплуатация многоквартирного дома</h3>
            <ul>
              <li>комплексная уборка мест общего пользования, вспомогательных помещений и придомовой территории; прочистка и промывка мусоропроводов; дератизация и дезинфекция; уборка снега и мусора;</li>
              <li>сбор твёрдых бытовых отходов у населения;</li>
              <li>содержание придомовой территории, включая уборку, уход за зелёными насаждениями, элементами благоустройства и иными объектами, предназначенными для обслуживания дома; зимой — очистка от снега и наледи;</li>
              <li>подготовка объекта к сезонным условиям эксплуатации (устранение неисправностей, наладка внутридомовых инженерных систем, гидравлические испытания);</li>
              <li>обеспечение технического обслуживания силами специализированных организаций: технические осмотры, планирование, выбор подрядчиков, технический надзор, приёмка работ и отчётность;</li>
              <li>обеспечение мер пожарной безопасности в соответствии с законодательством РФ;</li>
              <li>обслуживание внутридомового газового оборудования;</li>
              <li>содержание общестроительных конструкций (очистка кровли и козырьков подъездов от снега, мусора и наледи);</li>
              <li>работа диспетчерской службы: приём сообщений и заявок от населения и городских служб.</li>
            </ul>
          </div>`,
})

add('services/utilities.html', {
  title: 'ЖКУ и тарифы',
  nav: 'services',
  sidebar: servicesSidebar,
  sidebarActive: '/services/utilities.html',
  body: `<h1>Жилищно-коммунальные услуги и тарифы</h1>
          <p>Актуальные тарифы на содержание и коммунальные ресурсы публикуются в соответствии с решениями органов регулирования.</p>
          <div class="card-grid">
            <article class="card"><h3>Содержание жилья</h3><p>Тарифы на содержание и ремонт</p></article>
            <article class="card"><h3>Коммунальные услуги</h3><p>Тепло, вода, электроэнергия</p></article>
          </div>`,
})

add('services/extra.html', {
  title: 'Дополнительные услуги',
  nav: 'services',
  sidebar: servicesSidebar,
  sidebarActive: '/services/extra.html',
  body: `<h1>Дополнительные услуги и тарифы</h1>
          <p>Сервисы сверх обязательного содержания: заявки выполняются по согласованию и действующим расценкам.</p>`,
})

add('services/paid.html', {
  title: 'Платные услуги',
  nav: 'services',
  sidebar: servicesSidebar,
  sidebarActive: '/services/paid.html',
  body: `<h1>Платные услуги</h1>
          <p>Оформите заявку на платную работу — мастер свяжется для уточнения.</p>
          <form class="form" data-stub-form>
            <label>Адрес<input name="address" required /></label>
            <label>Услуга<select name="service"><option>Сантехника</option><option>Электрика</option><option>Прочее</option></select></label>
            <label>Комментарий<textarea name="comment" rows="4"></textarea></label>
            <button type="submit">Оставить заявку</button>
            <p class="form-note" data-form-note></p>
          </form>`,
})

const questionsSidebar = faqData.categories.map((cat) => [
  `${cat.title} (${cat.items.length})`,
  `/questions.html#${cat.id}`,
])

add('questions.html', {
  title: 'Вопросы',
  nav: 'questions',
  sidebar: questionsSidebar,
  sidebarActive: `/questions.html#${faqData.categories[0].id}`,
  body: renderFaqBody(faqData),
})

add('forms/meters.html', {
  title: 'Показания счётчиков',
  nav: 'clients',
  body: `<section class="content-panel">
          <h1>Передать показания счётчиков</h1>
          <form class="form" data-stub-form>
            <label>Лицевой счёт<input name="account" required /></label>
            <label>Адрес<input name="address" required /></label>
            <label>ХВС<input name="cold" inputmode="decimal" /></label>
            <label>ГВС<input name="hot" inputmode="decimal" /></label>
            <label>Электроэнергия<input name="power" inputmode="decimal" /></label>
            <button type="submit">Отправить показания</button>
            <p class="form-note" data-form-note></p>
          </form>
        </section>`,
})

add('forms/request.html', {
  title: 'Приём заявок',
  nav: 'clients',
  body: `<section class="content-panel">
          <h1>Приём заявок</h1>
          <form class="form" data-stub-form>
            <label>ФИО<input name="name" required /></label>
            <label>Телефон<input name="phone" type="tel" required /></label>
            <label>Адрес<input name="address" required /></label>
            <label>Тип заявки<select name="type"><option>Аварийная</option><option>Текущая</option><option>Консультация</option></select></label>
            <label>Описание<textarea name="desc" rows="5" required></textarea></label>
            <button type="submit">Отправить заявку</button>
            <p class="form-note" data-form-note></p>
          </form>
        </section>`,
})

add('forms/payment.html', {
  title: 'Оплата',
  nav: 'clients',
  body: `<section class="content-panel">
          <h1>Оплата услуг</h1>
          <p>Онлайн-оплата скоро станет доступна. Пока можно оплатить в банке, через терминал или по реквизитам в квитанции.</p>
          <form class="form" data-stub-form>
            <label>Лицевой счёт<input name="account" required /></label>
            <label>Сумма<input name="amount" inputmode="decimal" required /></label>
            <button type="submit">Перейти к оплате</button>
            <p class="form-note" data-form-note></p>
          </form>
        </section>`,
})

add('cabinet.html', {
  title: 'Кабинет клиента',
  nav: 'cabinet',
  body: `<section class="content-panel">
          <h1>Кабинет клиента</h1>
          <p>Личный кабинет скоро откроется. Пока можно передать показания, оставить заявку или написать через «Обратную связь».</p>
          <form class="form" data-stub-form>
            <label>Логин / лицевой счёт<input name="login" required /></label>
            <label>Пароль<input name="password" type="password" required /></label>
            <button type="submit">Войти</button>
            <p class="form-note" data-form-note></p>
          </form>
        </section>`,
})

add('search.html', {
  title: 'Поиск',
  nav: 'home',
  body: `<section class="content-panel">
          <h1>Поиск по сайту</h1>
          <form class="form" data-search data-search-base="search.html">
            <label>Запрос<input name="q" data-search-q placeholder="Введите запрос" /></label>
            <button type="submit">Найти</button>
          </form>
          <p data-search-result class="form-note">Введите запрос и нажмите «Найти».</p>
        </section>`,
})

add('sitemap.html', {
  title: 'Карта сайта',
  nav: 'sitemap',
  body: `<section class="content-panel">
          <h1>Карта сайта</h1>
          <div class="sitemap-cols">
            <div>
              <h2>Компания</h2>
              <ul>
                <li><a href="company/index.html">О компании</a></li>
                <li><a href="company/press.html">Пресс-центр</a></li>
                <li><a href="company/documents.html">Документы</a></li>
                <li><a href="company/team.html">Команда</a></li>
                <li><a href="company/vacancies.html">Вакансии</a></li>
                <li><a href="company/partners.html">Партнеры</a></li>
                <li><a href="company/contacts.html">Контакты</a></li>
              </ul>
            </div>
            <div>
              <h2>Клиентам</h2>
              <ul>
                <li><a href="clients/index.html">Клиентам</a></li>
                <li><a href="clients/my-home.html">Мой дом</a></li>
                <li><a href="clients/social.html">Меры соц. поддержки</a></li>
                <li><a href="clients/repairs.html">Ремонт</a></li>
                <li><a href="clients/reception.html">Приём граждан</a></li>
                <li><a href="clients/handbook.html">Справочник</a></li>
                <li><a href="clients/feedback.html">Обратная связь</a></li>
              </ul>
            </div>
            <div>
              <h2>Услуги и сервисы</h2>
              <ul>
                <li><a href="services/index.html">Услуги</a></li>
                <li><a href="forms/meters.html">Показания</a></li>
                <li><a href="forms/request.html">Заявки</a></li>
                <li><a href="forms/payment.html">Оплата</a></li>
                <li><a href="questions.html">Вопросы</a></li>
                <li><a href="cabinet.html">Кабинет клиента</a></li>
                <li><a href="search.html">Поиск</a></li>
              </ul>
            </div>
          </div>
        </section>`,
})

// cleanup default vite leftovers later
for (const page of pages) {
  const full = join(root, page.path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, shell(page), 'utf8')
}

console.log(`Generated ${pages.length} pages`)
