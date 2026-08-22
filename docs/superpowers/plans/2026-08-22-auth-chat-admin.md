# Auth + Chat + Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline). User already approved implement.

**Goal:** Email login, per-listing seller chat, two-owner admin on CoolAV.by, sharing Autora Firebase collections.

**Architecture:** Pure domain (chat id, gates, message mapping) tested first. Firebase adapters on top. Admin reads via new callable. iOS keeps `fromMe` for UI and stores `senderId` for the shared wire format.

**Tech Stack:** React 19, Vite 8, firebase JS SDK, vitest, Autora Swift Testing, firebase-functions v2.

## Global Constraints

- Firebase project: `serzhanovich-ecosystem-ce700`
- Collections only: `autora_*` (never Yoga/Wardrobe/Workout/Food)
- Do not deploy `firestore.autora.snippet.rules` alone
- Do not commit `.env`, `GoogleService-Info.plist`, secrets
- UI colors `#191919` / `#F4F3F3`, Russian copy
- Chat id: `chat_{listingId}_{minUid}_{maxUid}`
- Message wire: `senderId`, `text`, `at`, `participantIds`, `chatId`

---

### Task 1: Domain + tests (site)

**Files:**
- Create: `src/lib/autora/chatStart.ts`
- Create: `src/lib/autora/chatStart.test.ts`
- Create: `src/lib/autora/adminAccess.ts`
- Create: `src/lib/autora/adminAccess.test.ts`
- Modify: `package.json`, `vite.config.ts`

### Task 2: Firebase adapters + Auth/Chat UI

**Files:**
- Create: `src/lib/autora/firebase.ts`, `src/auth/AuthProvider.tsx`, `src/components/AuthModal.tsx`, `src/components/ChatModal.tsx`, `src/components/AdminPanel.tsx`
- Modify: `src/data/carListings.ts`, `src/App.tsx`, `src/components/CarDetailModal.tsx`, `src/components/PostAdModal.tsx`
- Create: `.env.example`

### Task 3: Autora iOS contract + admin function

**Files:**
- Modify: `Autora/Domain/SeedFile.swift` (`ChatMessage.senderId`)
- Modify: `Autora/Services/AppModel.swift` (`startChat` id)
- Create: `Autora/Domain/ChatFirestore.swift`
- Create: `AutoraTests/ChatFirestoreTests.swift`
- Modify: `firebase/functions/index.js` (`autoraAdminOverview`)
