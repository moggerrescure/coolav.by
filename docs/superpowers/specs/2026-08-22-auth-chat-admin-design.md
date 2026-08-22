# Auth, chat, admin — CoolAV.by + Autora

Date: 2026-08-22  
Status: approved

## Objective

На сайте: вход, чат покупатель↔продавец по объявлению, админка на двоих.  
Те же аккаунты и коллекции, что Autora. Проект Firebase: `serzhanovich-ecosystem-ce700`.  
Коллекции Yoga / Wardrobe / Workout / Food не трогаем.

## Shared contract

Collections (уже в `firestore.autora.snippet.rules`):

- `autora_users/{uid}` — `{ id, name, phone, email, isOwner }`
- `autora_chats/{id}` — `{ id, listingId, listingTitle, participantIds, lastText, lastAt, lastSenderId }`
- `autora_messages/{id}` — `{ id, chatId, senderId, text, at, participantIds }`
- `autora_reports/{id}` — `{ id, listingID, reason, reporterId, at }` (create-only для клиента)

Chat id: `chat_{listingId}_{min(uidA,uidB)}_{max(uidA,uidB)}`.  
Один тред на пару людей + объявление, не один тред на всё объявление.

`ChatMessage.senderId` — канон. iOS `fromMe` считается как `senderId == currentUid`. Старый seed с одним `fromMe` читается.

## Auth

Web: email + пароль (Firebase Auth).  
iOS: тот же проект; если нет `GoogleService-Info.plist` — локальная demo-сессия как сейчас.

Нельзя писать себе. Гость → модалка входа. Телефон остаётся.

## Admin

Два owner. Доступ: `OWNER_UIDS` / `OWNER_EMAILS` (Cloud Functions) + `VITE_ADMIN_EMAILS` (UI).  
Чужие чаты и жалобы — callable `autoraAdminOverview`, не ослабляем rules сестёр.

## Boundaries

- Не деплоить snippet rules соло
- Не коммитить `.env` / plist / секреты
- UI напарника: только кнопки входа / «Написать» / админ
- Каталог сайта пока локальный; у `CarListing` появляется `sellerId`

## Verify

- `npm test` (vitest) + `npm run build` на сайте
- `xcodebuild test` Autora (или `swift test` если доступно)
- Локально: `npm run dev` — логин, чат, админ
