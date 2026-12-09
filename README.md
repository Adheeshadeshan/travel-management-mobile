# Travel Management Mobile

Customer mobile app (Android and iOS) for the Travel Management Platform.

Part of the **Travel Management Platform**, a multi-tenant SaaS that helps travel agencies manage customers, travel packages, bookings, travel documents and payments.

> **Status:** Phase 1 – Planning & Architecture. Application code starts in Phase 2.

## Audience

Travel agency customers: view bookings and itineraries, upload passport and visa documents, pay invoices and receive reminders.

## Tech stack

- React Native with Expo (Expo Router, EAS Build)
- TypeScript (strict)
- TanStack Query
- Secure token storage with expo-secure-store
- Jest + React Native Testing Library, Maestro

## Platform repositories

| Repository | Description |
|---|---|
| [travel-management-api](https://github.com/Adheeshadeshan/travel-management-api) | ASP.NET Core Web API: business logic, auth, data access |
| [travel-management-web](https://github.com/Adheeshadeshan/travel-management-web) | Next.js staff/admin portal |
| [travel-management-mobile](https://github.com/Adheeshadeshan/travel-management-mobile) | React Native (Expo) customer app |

## Architecture and documentation

The platform's architecture docs live in the API repository:

- [Architecture overview](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/architecture.md)
- [API conventions](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/api-conventions.md)
- [Database schema](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/database.md)
- [Architecture Decision Records](https://github.com/Adheeshadeshan/travel-management-api/blob/main/docs/adr/README.md)

This app talks to the API only through its REST endpoints, using a TypeScript client generated from the API's OpenAPI document.

## Getting started

Setup instructions will be added when the app is scaffolded (Phase 2).

## Project management

Work is planned and tracked in Linear. Every branch and pull request references a Linear issue, for example `feature/CHA-14-scaffold-mobile`.
