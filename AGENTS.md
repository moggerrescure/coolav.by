# CoolAV.by

Автопортал Беларуси (каталог, сравнение, VIN, гараж, оценка). UI — статичный SPA; данные — Firebase `serzhanovich-ecosystem-ce700`, коллекции `autora_*`. Совместная разработка: напарник сделал UI; внутрянка общая с Autora iOS. PR в https://github.com/moggerrescure/coolav.by

## Tech stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS 3
- lucide-react
- oxlint
- Нет роутера
- Auth / чат: Firebase проект `serzhanovich-ecosystem-ce700`, коллекции `autora_*`
- Тесты домена: `npm test` (vitest)

## Commands

- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Preview: `npm run preview`
- Test: `npm test`

## Layout

```
src/App.tsx                 # одна страница + весь стейт каталога
src/components/             # модалки и гараж
src/data/carListings.ts     # тип CarListing + 8 захардкоженных объявлений
src/data/worldBrands.ts     # A–Z марки для пикера
src/utils/currency.ts       # курс с autora_fx/nbrb, fallback 3.28
src/lib/autora/             # Firestore / Functions / Storage
src/utils/imageCompressor.ts
public/cars/                # 7 jpg
public/hero_video.mp4
```

Секции одной страницы: hero/поиск → `#catalog` → `#garage` → `#comparison` → `#valuation` → footer.

Модалки: `CarDetailModal`, `PostAdModal`, `VinCheckModal`, `AutoAnalyticsModal`, `AdPickerModal`, `DemoModal`.

## Data

Источник правды: Firestore `autora_listings`, `autora_chats`, `autora_messages`, `autora_users`, `autora_favorites`, `autora_deferred`, `autora_owned`, `autora_fx/nbrb`.

localStorage — офлайн-кэш (`coolav_user_listings`, `coolav_deferred_cars`, `coolav_owned_cars`).

Каталог = свои + remote Firestore; `LIVE_CAR_LISTINGS` только если Firestore пуст. VIN callable `autoraVinCheck` (пока `unavailable`). Оценка — медиана живых объявлений. Демо-карточки сидятся с `sellerId` админа (`autoraSeedDemo`).

Канон полей: `docs/adr/0003-listing-wire.md`. Не деплоить `firestore.autora.snippet.rules` соло.

## Conventions

- Функциональные компоненты, named + default export у `App`
- Типы рядом с данными: `CarListing` в `carListings.ts`
- UI-текст на русском
- Не ломать вёрстку напарника без нужды: цвета `#191919` / `#F4F3F3`, `font-serif` для заголовков
- Не коммитить `.env`, `.env.local`, секреты, `node_modules`, `dist`
- Не деплоить Autora firestore snippet соло; не писать в коллекции Yoga/Wardrobe/Workout/Food
- Не править чужой UI «заодно»

## Boundaries

- Пока нет бэкенда — не выдумывать API-контракт в коде без спеки
- Новые фичи внутрянки: отдельная ветка от `main`, PR в `moggerrescure/coolav.by`
- Перед «готово» — `npm run build`
- Превью заказчику: `npm run build` и `npx firebase-tools deploy --only hosting` → https://coolav-by.web.app

## Memory

- codebase-memory project: `coolav.by`
- code-review-graph: repo root `/Users/borisserzhanovich/Projects/coolav.by`
