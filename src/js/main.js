import '../css/main.css'

function qs(sel, root = document) {
  return root.querySelector(sel)
}

function initNav() {
  const burger = qs('[data-burger]')
  const nav = qs('[data-nav]')
  if (!burger || !nav) return
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open')
    burger.setAttribute('aria-expanded', String(open))
  })
}

function initSearch() {
  const form = qs('[data-search]')
  if (!form) return
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const q = new FormData(form).get('q')?.toString().trim() || ''
    const base = form.getAttribute('data-search-base') || '/search.html'
    window.location.href = q ? `${base}?q=${encodeURIComponent(q)}` : base
  })
}

function initForms() {
  document.querySelectorAll('[data-stub-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const note = form.querySelector('[data-form-note]')
      if (note) {
        note.textContent = 'Заявка принята локально. Подключение отправки на сервер — на следующем этапе.'
      } else {
        alert('Форма готова. Отправка на сервер будет подключена позже.')
      }
      form.reset()
    })
  })
}

function highlightActive() {
  const path = window.location.pathname.replace(/index\.html$/, '').replace(/\/$/, '') || '/'
  document.querySelectorAll('[data-nav-path]').forEach((el) => {
    const target = el.getAttribute('data-nav-path')
    if (!target) return
    const norm = target.replace(/index\.html$/, '').replace(/\/$/, '') || '/'
    if (path === norm || (norm !== '/' && path.startsWith(norm))) {
      el.classList.add('is-active')
    }
  })
}

function fillSearchQuery() {
  const input = qs('[data-search-q]')
  if (!input) return
  const q = new URLSearchParams(window.location.search).get('q')
  if (q) {
    input.value = q
    const out = qs('[data-search-result]')
    if (out) out.textContent = `Результаты по запросу «${q}» появятся после подключения поиска.`
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initNav()
  initSearch()
  initForms()
  highlightActive()
  fillSearchQuery()
})
