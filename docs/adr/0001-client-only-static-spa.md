# ADR-0001: Client-only static SPA (current partner baseline)

## Status
Accepted (as-is from partner). Will be superseded when backend/auth ships.

## Date
2026-08-22

## Context

Напарник сдал статичный сайт CoolAV.by: каталог, сравнение двух объявлений, гараж, VIN, оценка, визард подачи объявления. Репозиторий: https://github.com/moggerrescure/coolav.by (`main` @ `5bf20ef`).

Нужно добавить внутрянку, не ломая готовый UI. Исходное состояние фиксируем, чтобы не «переизобретать» стек.

## Decision

Оставляем текущий фронт как source of truth для UI:

- React 19 + Vite 8 + TypeScript + Tailwind 3
- Одна страница (`src/App.tsx`), якорная навигация, модалки
- Данные и «сервисы» живут в клиенте: хардкод `LIVE_CAR_LISTINGS` + `localStorage`

Внутрянку подключаем поверх этих типов (`CarListing`, `GarageCar`, `DeferredPurchaseCar`), а не через переписывание вёрстки.

## Alternatives considered

### Сразу переписать на Next.js / роутер
- Pros: страницы, SSR, API routes
- Cons: ломает весь готовый UI и PR становится огромным
- Rejected на старте: сначала внутрянка в существующий SPA

### Сразу выкинуть localStorage
- Pros: один источник правды на сервере
- Cons: без спеки бэкенда нечем заменить
- Deferred: ключи `coolav_*` остаются адаптером до API

## Consequences

- Любой новый экран должен читать те же типы, что каталог и гараж
- Курс USD/BYN зашит (`3.28`) — живой курс потребует отдельного решения
- VIN / AI-оценка / «проверено» сейчас демо; нельзя выдавать их за прод-интеграции
- PR в апстрим идёт веткой от `main`, UI-файлы трогаем только если внутрянка этого требует
