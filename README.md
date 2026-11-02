# Інформаційна система операцій з нерухомістю

Курсовий проєкт з КПЗ, рівень IV (високий). Автор: ____________, група: ____________.
Призначення: пошук нерухомості, заявка на перегляд, облік статусів заявок. Постановка — `docs/task.md`.

## Запуск
1. Встановіть Node.js LTS (https://nodejs.org), перевірте: `node -v`, `npm -v`.
2. У папці проєкту: `npm install` (встановить json-server **0.17.4**).
3. Термінал 1: `npm start` (= `npx json-server --watch db.json --port 5000`). Не закривайте.
4. VS Code → ПКМ на `index.html` → **Open with Live Server** (відкриється сторінка клієнта; адміністратор — `admin.html`).

Адреси: API — http://localhost:5000/offers, http://localhost:5000/requests; сторінки — `index.html` (клієнт), `admin.html` (адміністратор) (Live Server, зазвичай http://127.0.0.1:5500). Адреса API задана в одному місці: `API_URL` у `js/api.js`.

## Патерни
- **Repository** — `js/api.js`: `getOffers`, `createRequest`, `updateRequestStatus` тощо; HTML-код у ньому відсутній.
- **State** — `js/states.js`: статуси заявки та допустимі переходи; використовується в `js/admin.js`.

## Структура
`index.html`, `index.html` (клієнт), `admin.html` (адміністратор), `css/style.css`, `js/{api,states,client,admin}.js`, `db.json`, `docs/task.md`.

Сторінки не мають серверного захисту доступу (за умовою ролі не реалізуються).
