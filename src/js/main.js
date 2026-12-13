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
        note.textContent = 'Заявка принята. Мы свяжемся с вами.'
      } else {
        alert('Заявка принята. Мы свяжемся с вами.')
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
    if (out) out.textContent = `По запросу «${q}» пока ничего не найдено.`
  }
}

function initFaq() {
  const root = qs('[data-faq]')
  if (!root) return

  const categories = [...root.querySelectorAll('[data-faq-category]')]
  const byId = new Map(categories.map((el) => [el.id, el]))
  const itemToCategory = new Map()
  categories.forEach((cat) => {
    cat.querySelectorAll('.faq-item[id]').forEach((item) => {
      itemToCategory.set(item.id, cat.id)
    })
  })

  const defaultId = categories[0]?.id || 'monetization'

  function setSidebarActive(categoryId) {
    document.querySelectorAll('.sidebar__link[data-nav-path^="/questions.html"]').forEach((link) => {
      const path = link.getAttribute('data-nav-path') || ''
      link.classList.toggle('is-active', path === `/questions.html#${categoryId}`)
    })
  }

  function activate(categoryId, scrollId) {
    const nextId = byId.has(categoryId) ? categoryId : defaultId
    categories.forEach((cat) => {
      cat.classList.toggle('is-active', cat.id === nextId)
    })
    setSidebarActive(nextId)
    if (!scrollId) return
    requestAnimationFrame(() => {
      const target = document.getElementById(scrollId)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function syncFromHash() {
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    if (!hash) {
      activate(defaultId)
      return
    }
    if (byId.has(hash)) {
      activate(hash)
      return
    }
    if (itemToCategory.has(hash)) {
      activate(itemToCategory.get(hash), hash)
      return
    }
    activate(defaultId)
  }

  window.addEventListener('hashchange', syncFromHash)
  syncFromHash()
}

document.addEventListener('DOMContentLoaded', () => {
  initNav()
  initSearch()
  initForms()
  highlightActive()
  fillSearchQuery()
  initFaq()
})
