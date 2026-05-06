# CircleTrust MVP Project Structure Report

This report details the existing codebase structure of the CircleTrust MVP, based on the provided `circletrust_mvp(1).zip` file. Understanding this architecture is crucial for integrating new features while preserving current functionality.

## 1. Overall Project Layout

The project follows a monorepo-like structure, with distinct directories for mobile application components, backend services, and shared utilities. The primary technologies identified include Expo/React Native for the mobile frontend, Node.js with tRPC for the backend API, and Drizzle ORM with MySQL for database interactions.

```
/home/ubuntu/circletrust_mvp:
├── app/                  # Mobile application (Expo/React Native)
│   ├── (tabs)/           # Tab-based navigation screens
│   │   ├── _layout.tsx   # Tab navigator configuration
│   │   ├── chat.tsx
│   │   ├── circle.tsx    # Matched circle display, member reveal
│   │   ├── events.tsx    # Event listing and creation
│   │   └── index.tsx     # Home screen, matching flow initiation
│   ├── _layout.tsx       # Root Expo layout, providers
│   └── ...
├── assets/               # Static assets like images
├── components/           # Reusable UI components
│   └── circle-hatching-overlay.tsx # Matching animation
├── constants/            # Application-wide constants
├── drizzle/              # Drizzle ORM configurations and schema
│   ├── migrations/       # Database migration files
│   └── schema.ts         # Database schema definition
├── hooks/                # React hooks
├── lib/                  # Core libraries and state management
│   ├── _core/            # Core utilities (API, Auth, etc.)
│   ├── circletrust-demo.ts # Static demo data and types
│   ├── circletrust-state.tsx # Client-side React context for preview state
│   └── trpc.ts           # Frontend tRPC client setup
├── scripts/              # Utility scripts
├── server/               # Backend services (Node.js, tRPC)
│   ├── _core/            # Core server utilities
│   ├── db.ts             # Database interactions, business logic, demo state
│   └── routers.ts        # tRPC API route definitions
├── shared/               # Shared types and constants between frontend/backend
├── tests/                # Test files
└── ...                   # Configuration files (package.json, tsconfig.json, etc.)
```

## 2. Mobile Application (Expo/React Native)

The mobile application is built using Expo and React Native, providing a cross-platform solution. Navigation is managed through Expo Router, specifically utilizing a tab-based layout. Key screens relevant to the current task include:

*   **`app/(tabs)/index.tsx`**: This is the home screen where the circle matching process is initiated. It orchestrates the display of the `CircleHatchingOverlay` and handles the `requestCirclePlacement()` and `finishCircleHatching()` calls, which manage the matching state and navigation to the circle screen.
*   **`app/(tabs)/events.tsx`**: This screen currently lists upcoming events and provides a form for users to suggest new public meetups. It uses local state (`useState`) to manage events and RSVP statuses, and `useCircleTrust` for user preferences and capacity policy. This will be a primary integration point for the new meetup suggestions.
*   **`app/(tabs)/circle.tsx`**: Displays the details of a matched circle, including its members. Notably, it already implements a staggered member reveal animation, which aligns with the requirements for the simplified matching screen's end state.
*   **`components/circle-hatching-overlay.tsx`**: This component encapsulates the existing circle hatching animation, including pulsing effects, cracking visuals, and text progression. It differentiates between first-time and repeat matches, leading to `FULL_STEPS` or `SHORT_STEPS` animations respectively.

## 3. Backend Services (Node.js with tRPC)

The backend is implemented in Node.js and leverages tRPC for type-safe API communication between the frontend and backend. The core components are:

*   **`server/routers.ts`**: Defines the tRPC API endpoints, including authentication routes (`auth`) and CircleTrust-specific routes (`circleTrust`). It uses `zod` for input validation and orchestrates calls to the `db.ts` module for data operations.
*   **`server/db.ts`**: This file serves as the central hub for database interactions and business logic. It contains Drizzle ORM helpers for MySQL, defines various CircleTrust domain types, and implements the backend functions exposed via tRPC (e.g., `saveProfile`, `runMatching`, `listEvents`, `createEvent`). Crucially, it also manages an in-memory demo state for various entities, making it an ideal place to introduce the new meetup suggestion logic and its in-memory cache.
*   **`server/_core/env.ts`**: Manages environment variables for the server. A new entry will be required here for the Google Places API key.

## 4. Database (Drizzle ORM with MySQL)

The database schema is defined using Drizzle ORM for MySQL. The `drizzle/schema.ts` file outlines several tables:

*   **`users`**: Core user information.
*   **`profiles`**: User profiles, including `firstName`, `ageRange`, `interestsJson`, `goalsJson`, `personality`, and `availabilityJson`. The `personality` field (`calm`, `social`, `active`, `focused`) is directly relevant for mapping to activity types in the meetup suggestion engine.
*   **`locationSignals`**: Stores privacy-preserving location data (`latitude`, `longitude`, `precisionMiles`, `consentedAt`). This will be essential for querying nearby places without exposing exact user locations.
*   **`circles`**: Information about matched circles.
*   **`circleMemberships`**: Links users to circles, including `approximateDistanceRange`.
*   **`events`**: Existing event details, including `generalMeetingPoint`.

## 5. Key Findings and Extension Points

*   **Meetup Suggestion Engine:** The `server/db.ts` file is the most suitable location to implement the new Places API integration, activity-type mapping, and in-memory caching. This allows for reuse of existing data access patterns and demo state management.
*   **Mobile UI Integration:** The `app/(tabs)/events.tsx` screen is the primary target for displaying the new meetup suggestions. A new `MeetupCard` component will be created to render these suggestions.
*   **Matching Screen Simplification:** The `components/circle-hatching-overlay.tsx` component will be modified to simplify the animation flow, removing the distinction between `FULL_STEPS` and `SHORT_STEPS` and focusing on a minimal, premium glow and light-expand transition. The existing member reveal logic in `app/(tabs)/circle.tsx` can be adapted for the end state.
*   **Privacy:** The existing codebase already emphasizes privacy, particularly with `locationSignals` storing approximate distances and `events` using general meeting points. The new meetup suggestion engine will adhere to these principles by only exposing general area information and distance ranges.

This analysis provides a solid foundation for proceeding with the requested feature extensions. The next steps will involve implementing the backend suggestion engine, followed by the mobile UI and matching screen modifications.
