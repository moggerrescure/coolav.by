# ADR-0003: Shared listing / message / user wire schema

## Status
Accepted

## Date
2026-08-22

## Context

Сайт и Autora писали объявления разными полями (`body` vs `bodyType`, `fuel` vs `fuelType`, base64 vs `file://`). Чат уже каноничен. Нужен один документ Firestore.

## Decision

Коллекции только `autora_*`. Канон listing:

`id, sellerId, sellerName, sellerPhone, make, model, year, priceBYN, priceUSD, mileageKm, city, engine, fuelType, transmission, bodyType, drive, status, isDemo, title, description, photoURLs[], image, createdAt, bumpedAt, verified, historyCheck`

- `fuelType`: `gasoline | diesel | hybrid | ev`
- `bodyType`: `sedan | suv | wagon | coupe | hatchback | liftback`
- Клиенты читают алиасы iOS: `body`, `fuel`, `drivetrain`
- Сообщение: `senderId, text, at, participantIds, chatId`
- Юзер: `id, name, phone, email`
- Фото только HTTPS в Storage `autora/{uid}/listings/{listingId}/`

Демо-карточки CoolAV сидятся в Firestore с `isDemo: true` и `sellerId` админа. Фейковые `demo-seller-*` / `legacy-*` в чат не пускаем.

## Consequences

- `LIVE_CAR_LISTINGS` — fallback, если Firestore пуст
- VIN/оценка/курс — Cloud Functions, не клиентские формулы как «правда»
