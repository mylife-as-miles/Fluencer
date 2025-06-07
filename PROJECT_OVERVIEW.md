# Fluencer Project Overview

## Table of Contents

1. [Project Purpose](#project-purpose)
2. [Tech Stack](#tech-stack)
3. [Architecture & Folder Structure](#architecture--folder-structure)
   - [Root Files](#root-files)
   - [src/app](#srcapp)
   - [src/components](#srccomponents)
     - [UI Primitives (`ui/`)](#ui-primitives-ui)
     - [Avatar Components](#avatar-components)
     - [Gallery Components](#gallery-components)
     - [Realistic Avatar Components](#realistic-avatar-components)
     - [Voice & Audio Components](#voice--audio-components)
     - [Utility & Misc Components](#utility--misc-components)
   - [src/contexts](#srccontexts)
   - [src/lib](#srclib)
   - [src/utils](#srcutils)
   - [public & data](#public--data)
4. [Data & State Management](#data--state-management)
5. [API & Storage Integrations](#api--storage-integrations)
6. [Routing, Middleware & Security](#routing-middleware--security)
7. [Styling & Animations](#styling--animations)
8. [Workflow & User Flows](#workflow--user-flows)
9. [Variable & File Scope Guidelines](#variable--file-scope-guidelines)
10. [Getting Started](#getting-started)
11. [Further Reading](#further-reading)

---

## Project Purpose

Fluencer is a web platform that enables users to _generate_, _train_, and _manage_ AI-driven avatars and videos, augmenting them with text-to-speech (TTS) scripts, voice recordings, and visual customization. It provides:

- **Avatar Creation & Continuation**: Upload calibration media, generate avatars, and continue training existing ones.
- **Video Generation**: Apply scripts and TTS voices to avatars to produce dynamic videos.
- **Media Gallery**: Store, preview, and manage generated content.
- **Credit System**: Track user credits for operations (training, generation).
- **Authentication & Profile**: Secure login/register, user profiles, and permissions.

This overview serves as the single entry point for new contributors to understand the codebase.

---

## Tech Stack

- **Next.js (13+)**: App Router, React 18, Server & Client Components
- **TypeScript**: Static typing throughout
- **Zustand**: Lightweight global state (`src/lib/*Store.ts`)
- **Tailwind CSS**: Utility-first styling
- **Sonner**: Toast notifications
- **Axios**: HTTP client (`src/lib/api.ts`)
- **Cloudinary & Supabase**: Media storage
- **Three.js**: 3D loading animations
- **WaveSurfer.js**: Audio waveform recording
- **React Icons**: UI icons

---

## Architecture & Folder Structure

### Root Files

- `README.md`: Basic startup instructions.
- `package.json` / `pnpm-lock.yaml`: Dependencies and scripts.
- `tsconfig.json`, `next.config.ts`: TypeScript & Next.js config.
- `tailwind.config.ts`, `postcss.config.mjs`: Tailwind setup.
- `middleware.ts`: Next.js middleware handling auth-based route guarding.
- `components.json`: IDE/VSCode component browser config.

### src/app

Handles Next.js App Router. Key files:

- `layout.tsx`: Root layout, providers (`AuthProvider`, `AudioRecorderProvider`, `Toaster`).
- `page.tsx`: Home page entry.
- `globals.css`: Global Tailwind resets.
- `/api/*`: Serverless API routes (avatar, TTS, auth endpoints).

### src/components

All reusable UI and feature components, organized by domain:

#### UI Primitives (`ui/`)

Low-level wrapped primitives using Radix or custom Tailwind patterns:

- `button.tsx`, `input.tsx`, `card.tsx`, `dialog.tsx`, `popover.tsx`, etc.
- These export styled components (`<Button>`, `<Input>`, `<Card>`, etc.) for consistent design.

#### Avatar Components

- **Generate Flow** (`GenerateAvatarButton.tsx`, `MyAvatarMediaUploader.tsx`, `MyAvatarSetupPanel.tsx`, `ScriptTextArea.tsx`, etc.):

  - Use `useGenerateAvatarStore` to manage calibration uploads, language and TTS selection, script text.
  - `ContinueTrainingButton.tsx`: Calls `useMyAvatarStore().continueTraining(avatarId)` then `useCreditStore().fetchCredits()` on success.
  - `MyAvatarScript.tsx`: Toggles caption and RS skip settings via `useMyAvatarStore` and stores script to `useSpeechStore`.

- **MyAvatar Management** (`MyAvatar.tsx`, `MyAvatarList.tsx`, `MyAvatarGrid.tsx`, `MyAvatarCard.tsx`, `RemoveAvatarButton.tsx`, `MyAvatarPreviewDialog.tsx`, `SubmitMyAvatarVideoButton.tsx`):
  - `useMyAvatarStore` handles CRUD of user avatars.
  - List, select, preview, remove, continue training, and submit video payload (`SubmitMyAvatarVideoButton`).

#### Gallery Components

Under `MyGalleryComponents/`, analogues of the above but for **generated videos**:

- `MyGallery.tsx`, `AvatarGrid.tsx`, `AvatarCard.tsx`, `AvatarPreviewDialog.tsx`, `VideoPlayer.tsx`, `DeleteGeneratedVideo.tsx`, `DownloadVideoButton.tsx`.
- Use `useGenerateAvatarStore` for generated content.

#### Realistic Avatar Components

Under `RealisticAvatarComponents/`, alternate avatar listing using `useAvatarStore`:

- `RealisticAvatar.tsx` (list), `AvatarGrid`, `AvatarCard`, `AvatarImage`, `AvatarPreviewDialog`, `VideoPlayer`.
- Also manages favorites via provided `handleFavorite` prop.

#### Voice & Audio Components

- **TTS & Voice**: `TTSLanguageSelector.tsx`, `TTSGeneratorPopup.tsx` use `useGenerateAvatarStore`, `useAudioRecorder`.
- **Voice Management**: `MyVoice.tsx`, `MyVoiceForm.tsx`, `MyVoiceList.tsx`, `VoiceSelector.tsx` — manage voice uploads, playback, deletion with `useVoiceStore`.
- **WaveSurferRecorder.tsx**: Audio recording with waveform, stores blobs, interacts with `AudioRecorderContext`.
- **VideoReady.tsx**: Polling generated video status, AWS result display.

#### Utility & Misc Components

- `ImageUpload.tsx`, `UploadBox.tsx`, `LanguageDropdown.tsx`, `ResolutionDropdown.tsx`, `Script.tsx`, `ScriptSection.tsx`, `UserAvatar.tsx`, `Navbar.tsx`, `LoginForm.tsx`, `RegisterForm.tsx`, `LogoutButton.tsx`, `LoginForm.tsx`, etc.
- Mostly forms and UI controls utilizing `react-hook-form`, `zod` for validation, and stores for auth & credit.

### src/contexts

- `AuthProvider.tsx`: React Context for auth state (`user`, `accessToken`, `login()`, `logout()`), wraps `_app`.
- `AudioRecorderContext.tsx`: Manages `isRecording` flag across recording components.

### src/lib

Global utilities and Zustand stores:

- **API**: `api.ts`: Axios instance with base URL and interceptors (auth token injection).
- **Stores**:

  - `authStore.ts`: `useAuthStore` for client-side token caching (Zustand).
  - `myAvatarStore.ts`: CRUD & train avatars.
  - `generateAvatarStore.ts`: Generated videos, media uploads, TTS config.
  - `loadingStore.ts`: Polling state & status text.
  - `creditStore.ts`: User credit count & `fetchCredits()`.
  - `voiceStore.ts` & `voiceDropdownStore.ts`: Voice data & selection.
  - `avatarStore.ts`: Realistic avatar list and favorites.
  - `speechStore.ts`: Global `scriptText`, caption settings (#Zustand).

- **Upload Helpers**:

  - `cloudinary.ts`: `uploadToCloudinary`, `uploadVideoToCloudinary`, `uploadAudioToCloudinary`.
  - `supabaseUploader.ts`: `uploadFileToSupabase`, `uploadMultipleFilesToSupabase`.

- **Utilities**:
  - `utils.ts`: `cn()` className merge helper.

### src/utils

Generic utilities:

- `animations.ts`: Framer Motion page transition variants.
- `supabaseClient.ts`: Initialize Supabase client from env.

### public & data

- Static assets: `favicon.ico`, manifest icons, brand images.
- `public/data/avatar.json`: Seed data for dev preview.

---

## Data & State Management

- **Zustand**: Each store (`useMyAvatarStore`, `useGenerateAvatarStore`, etc.) exposes state values and actions. Scoped to feature.
- **React Context**: `AuthProvider` for auth tokens, `AudioRecorderContext` for recording flag.
- **Local Component State**: UI flags (`isContinuing`, `isLoading`, form inputs) via `useState` or `react-hook-form`.
- **React Query**: Not used directly; stores handle async fetches.

---

## API & Storage Integrations

- **HTTP**: All server calls use the Axios instance in `src/lib/api.ts`:
  - Configured with a base URL and interceptors that auto-inject the `access_token` from `useAuthStore` into headers and handle errors globally.
  - Feature stores (`useMyAvatarStore`, `useGenerateAvatarStore`, etc.) import and call this `api` object against RESTful JSON endpoints under `/api/*` (e.g., `api.post('/avatar/train', payload)`).
  - Calls use `async/await` within `try/catch` blocks; errors are caught and surfaced via `toast` notifications.
  - Dedicated API helper files (`avatarApi.ts`, `ttsApi.ts`) wrap common endpoint logic for readability and reuse.
- **Media Upload**:
  - Images and video uploads utilize `cloudinary.ts` helpers (`uploadToCloudinary`, `uploadVideoToCloudinary`).
  - Audio uploads leverage Supabase via `supabaseUploader.ts`.

---

## Routing, Middleware & Security

- **Middleware** (`middleware.ts`): Guards protected routes (`/profile`, `/pricing`) by checking `access_token` cookie. Redirects to `/login` if missing.
- **Next.js App Router**: File-based routes under `src/app`, with `layout.tsx` wrapping providers.

---

## Styling & Animations

- **Tailwind CSS**: Utility classes for styling. Merged via `cn()` in ui primitives.
- **Framer Motion**: Page transitions using `pageVariants` in `animations.ts`.
- **3D Loading**: `ThreeDLoadingAnimation.tsx` uses Three.js shader to display progress sphere.

---

## Workflow & User Flows

1. **Authentication**: `/login` & `/register` forms using `LoginForm.tsx`/`RegisterForm.tsx`. On login, store token in `useAuthStore` & cookie.
2. **Avatar Creation**:
   - Upload images/video → `GenerateAvatarButton` triggers backend.
   - Select language, resolution, script → `ScriptTextArea`, `TTSLanguageSelector`, `ResolutionDropdown`.
3. **Profile & Avatar Management**:
   - `/profile` page: user profile management (update profile via `ProfileForm.tsx`, logout via `LogoutButton`, delete account via `DeleteAccountButton`).
   - Within the profile dashboard, the `MyAvatarSection` component enables seamless in-page switching between:
     - `MyAvatarList` to view existing avatars,
     - `MyAvatarSetupPanel` for calibration and setup,
     - `ScriptSection` to edit/manage scripts (caption & RS skip settings via `useSpeechStore`).
   - Contextual action buttons (`ContinueTrainingButton`, `RemoveAvatarButton`, `MyAvatarPreviewDialog`) allow training continuation, deletion, and preview without navigation.
4. **Video Generation**:
   - Submit script + avatar → `SubmitMyAvatarVideoButton` calls store and deducts credits.
   - Poll job via `useLoadingStore`, show progress in `LoadingAnimation` or `ThreeDLoadingAnimation`.
   - On ready, display `VideoReady` with `<video>` and `DownloadVideoButton`.
5. **Gallery**: `/gallery` uses `MyGallery` components to browse and delete or favorite generated videos.
6. **Voice Management & TTS**:
   - `/voice` page uses `MyVoiceList`, `MyVoiceForm`, and `VoiceSelector` to manage custom voices.
   - TTS generation via `TTSGeneratorPopup` and integrated into scripts.
7. **In-Page Navigation & Component Switching**:
   - The platform provides maximum mobility by keeping users on the same page context; workflows run inline without full page reloads.
   - Next.js App Router nested layouts, client components, Zustand state, and conditional rendering power seamless transitions.
   - Modals and dialogs (`Radix UI`) and section toggles are used to enable end-to-end flows (avatar setup, scripting, video generation) in-place.

---

## Variable & File Scope Guidelines

- **File Scope**: Each component/file imports exactly required hooks/stores. Prefer local state (`useState`) for UI flags.
- **Store Actions**: CRUD & side effects live in stores (`useXYZStore`); components focus on UI.
- **Naming**: `isX`, `setX` for boolean flags. `handleX` for event handlers. Prop interfaces named `<ComponentName>Props`.
- **Handlers**: Async handlers wrap calls in `try/catch/finally`, set loading flags, show `toast` notifications.

---

## Getting Started

1. `pnpm install`
2. Copy `.env.example` → `.env.local` and set API & Supabase env vars.
3. `pnpm dev` to start Next.js at `http://localhost:3000`.

---

## Further Reading

- Zustand docs: https://github.com/pmndrs/zustand
- Next.js App Router: https://nextjs.org/docs/app
- Tailwind CSS: https://tailwindcss.com/docs
- Sonner toasts: https://github.com/sonner/components

---

_End of Project Overview_
