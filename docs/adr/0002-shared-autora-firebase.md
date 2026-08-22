# ADR-0002: Shared Autora Firebase for CoolAV.by auth and chat

## Status
Accepted

## Date
2026-08-22

## Context

Сайт — статичный SPA. Нужны логин, чат продавец↔покупатель и админка на двоих. iOS Autora уже целится в `serzhanovich-ecosystem-ce700` с префиксом коллекций `autora_*`, чтобы не пересечься с Yoga/Wardrobe/Workout/Food.

## Decision

Сайт — ещё один клиент того же проекта. Web app `CoolAV.by`. Коллекции только `autora_*`. Админские чтения — callable `autoraAdminOverview` + `OWNER_UIDS`/`OWNER_EMAILS`. Канон сообщения: `senderId`, не `fromMe`.

## Alternatives considered

### Отдельный Firebase под сайт
Ломает общий аккаунт с Autora.

### localStorage-only
Два админа не видят одно и то же.

### Ослабить Firestore rules для админов
Риск задеть sister apps. Function безопаснее.

## Consequences

- Нужен `.env.local` с Web SDK (не в git)
- Email/password надо включить в Auth console
- Autora iOS app ещё не создан в проекте — без plist остаётся demo session
- Деплой snippet rules соло запрещён
