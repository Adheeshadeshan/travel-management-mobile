# Travel Management Mobile

Customer mobile app (Android and iOS) for the Travel Management Platform.

Part of the **Travel Management Platform**, a multi-tenant SaaS that helps travel agencies manage customers, travel packages, bookings, travel documents and payments.

> **Status:** Phase 2 – Development environment setup.

## Audience

Travel agency customers: view bookings and itineraries, upload passport and visa documents, pay invoices and receive reminders.

## Tech stack

- React Native with Expo (Expo Router, EAS Build)
- TypeScript (strict)
- TanStack Query
- Secure token storage with expo-secure-store
- Jest + React Native Testing Library, Maestro

## Platform repositories

| Repository                                                                             | Description                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [travel-management-api](https://github.com/Adheeshadeshan/travel-management-api)       | ASP.NET Core Web API: business logic, auth, data access |
| [travel-management-web](https://github.com/Adheeshadeshan/travel-management-web)       | Next.js staff/admin portal                              |
| [travel-management-mobile](https://github.com/Adheeshadeshan/travel-management-mobile) | React Native (Expo) customer app                        |

## Architecture and documentation

The platform's architecture docs live in the API repository:

- [Architecture overview](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/architecture.md)
- [API conventions](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/api-conventions.md)
- [Database schema](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/database.md)
- [Architecture Decision Records](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/adr/README.md)

This app talks to the API only through its REST endpoints, using a TypeScript client generated from the API's OpenAPI document.

## Getting started

### Prerequisites

| Tool                           | Version                                          |
| ------------------------------ | ------------------------------------------------ |
| Node.js                        | 24.15+ (LTS)                                     |
| pnpm                           | 12+ (`npm install -g pnpm --allow-scripts=pnpm`) |
| [Expo Go](https://expo.dev/go) | On an Android phone (or iPhone)                  |

Android Studio and Xcode are not required: Expo Go runs the app during development, and EAS builds it in the cloud.

### Setup

```bash
git clone https://github.com/Adheeshadeshan/travel-management-mobile.git
cd travel-management-mobile
pnpm install
cp .env.example .env        # then set EXPO_PUBLIC_API_BASE_URL
pnpm start                  # starts Metro and shows a QR code
```

### Running on your phone with Expo Go

1. Connect the phone and the PC to the **same Wi-Fi network**.
2. Run `pnpm start`. If Windows Firewall asks about Node.js, allow access on **private networks**.
3. Open **Expo Go** on Android and tap **Scan QR code** (on iPhone, scan with the Camera app).
4. The app loads over Wi-Fi. Saving a file reloads it automatically.

If the phone can't connect (e.g. on public or office Wi-Fi), run `pnpm start --tunnel`.

### Environment variables

| Variable                   | Description                                                                                                                                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL` | Base URL of [travel-management-api](https://github.com/Adheeshadeshan/travel-management-api). On a phone use your PC's LAN IP (e.g. `http://192.168.1.20:5080`), never `localhost`; on the Android emulator use `http://10.0.2.2:5080`. |

`EXPO_PUBLIC_*` values are bundled into the app, so they are **not secret**. Variables are validated in [`src/lib/env.ts`](src/lib/env.ts).

### Scripts

| Command                                  | Description                                          |
| ---------------------------------------- | ---------------------------------------------------- |
| `pnpm start`                             | Start the Expo dev server (Metro)                    |
| `pnpm lint`                              | ESLint (`eslint-config-expo`)                        |
| `pnpm typecheck`                         | TypeScript compiler                                  |
| `pnpm test`                              | Jest (`jest-expo`) + React Native Testing Library    |
| `pnpm test:watch` / `pnpm test:coverage` | Tests in watch mode / with coverage                  |
| `pnpm format` / `pnpm format:check`      | Prettier                                             |
| `pnpm doctor`                            | `expo-doctor`: checks dependency versions and config |

Add packages with `pnpm expo install <package>` (not `pnpm add`) so versions match the Expo SDK.

### Project structure

```
src/
├── __tests__/app/    Tests for screens in app/
├── app/              Screens and navigation (Expo Router, file-based)
├── components/ui/    Shared UI components
├── features/         One folder per business module
├── lib/              Env validation, API client
└── theme/            Colors and spacing tokens
```

> **Only routes and layouts go in `src/app/`.** Expo Router bundles every file in that folder as a screen, including tests. A test file there pulls Node-only testing libraries into the app and breaks the bundle. Put screen tests in `src/__tests__/app/` instead. Other tests can sit next to their code (for example `src/lib/env.test.ts`).

Native `android/` and `ios/` folders are generated by Expo (Continuous Native Generation) and are not committed; configure the app in [`app.config.ts`](app.config.ts).

## Project management

Work is planned and tracked in Linear. Every branch and pull request references a Linear issue, for example `feature/cha-14-scaffold-mobile`.
