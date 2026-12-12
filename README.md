# ООО «ДЕЗ» — коммерческий сайт (фронт)

Адаптивный фронт по макету Figma (практика Алины Серковой).  
Стек: Vite + HTML/CSS/JS. Без бэкенда: формы — локальные заглушки.

## Запуск

```bash
npm install
npm run dev
```

Сборка:

```bash
npm run build
npm run preview
```

## Структура

- `index.html` — главная
- `company/` — о компании, пресс-центр, команда, документы…
- `clients/` — клиентам, мой дом, соцподдержка, обратная связь…
- `services/` — услуги (добиты в стиле макета)
- `forms/` — показания, заявки, оплата
- `questions.html`, `cabinet.html`, `search.html`, `sitemap.html`
- `src/css/main.css`, `src/js/main.js`
- `public/assets/` — логотип и фото из Figma
- `scripts/generate-pages.mjs` — пересборка HTML-страниц

## GitHub Pages

Сайт: https://mrmitin78-arch.github.io/uk-dez/

Деплой идёт автоматически из `main` через Actions (base `/uk-dez/`).
