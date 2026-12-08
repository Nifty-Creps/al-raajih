# Al-Raajih mobile app

The Al-Raajih Institute app for iOS and Android, built with **Expo SDK 58** and **Expo Router**.
It is a native rebuild of the web app in `artifacts/al-raajih-course` and talks to the same
API server (`artifacts/api-server`), so learners, teachers and admins use the same accounts.

## What's inside

| Area | Screens |
| --- | --- |
| Public (tabs) | Home (intro video, scholars, roadmaps, course library), Courses, Roadmap (Qur’an 7 stages / Arabic 3 stages), Contact (WhatsApp enquiry wizard), My space / Portal |
| Courses | Tuhfatul Atfaal with bank-transfer enrolment + WhatsApp confirmation; Jazariyyah and Shatibiyya + Durrah enquiry pages; About; Plans & fees |
| Account | Sign in, create account (incl. invitation links), verify email, forgot / reset password |
| Learner | Assigned courses, course space (lessons by unit with progress, live classes, resources & recordings, discussions, class messages), lesson player (YouTube, reading, links, quizzes, private notes), private-lesson space |
| Teacher | Teaching courses, lesson editor (all formats incl. quiz builder), publish/unpublish, live-class scheduling, resource & recording uploads, announcements, messages, private lessons |
| Admin | Account list with filters and search, invitations, direct student/teacher accounts, role, course access, course teachers, private teacher, deactivate/restore |

## Run it

```bash
cd mobile
npm install
cp .env.example .env          # then set EXPO_PUBLIC_API_URL to your API host
npx expo start                # scan the QR code with Expo Go, or press i / a
```

`EXPO_PUBLIC_API_URL` is the host that serves `/api/...` (for example your Replit deployment URL),
with no trailing slash. On a phone, `localhost` means the phone itself, so use the deployed URL or
your computer's LAN address.

Useful scripts: `npm run typecheck`, `npx expo export --platform ios|android|web`.

## How it connects to the monorepo

- The app is **not** part of the pnpm workspace (it pins React 19.3 for Expo SDK 58, while the web
  app uses the workspace React). Install it with `npm` inside `mobile/`.
- It reuses the generated React Query client in `lib/api-client-react` directly. `metro.config.js`
  watches that folder and resolves its imports from `mobile/node_modules`, and `tsconfig.json`
  maps `@workspace/api-client-react` to it. Re-running the API codegen updates the app too.
- Sign-in on mobile: the app sends `X-Al-Raajih-Client: mobile` to `/api/auth/sign-in` and
  `/api/auth/verify-email`; the server returns the session token in an `X-Session-Token` header.
  The app keeps it in the device keychain (expo-secure-store) and sends it as
  `Authorization: Bearer …`. Browser sessions still use the httpOnly cookie unchanged.

## Design

- Institute surfaces: near-black and cool grey with a muted slate-blue accent; Playfair Display
  headings, Familjen Grotesk body, Martian Mono labels.
- Study spaces (learner and teacher): warm paper with forest ink and olive accents.
- Course accents: Tuhfatul Atfaal olive/brass, Jazariyyah slate-blue, Shatibiyya + Durrah sage.
- App icon and splash use the institute's calligraphic emblem.

## Building for the stores

```bash
npx eas-cli@latest build --profile preview --platform all
```

Bundle id / package: `com.alraajih.institute` (change in `app.json` if you already own another).
Deep links use the `alraajih://` scheme, e.g. `alraajih://auth/reset-password?token=…`.

## Notes

- Lesson completion and private notes are stored on the device, as they are on the web app.
- Videos: YouTube lessons play in an embedded player; class recordings stream with the learner's
  session; documents download and open in the system share sheet.
