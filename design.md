# CircleTrust Mobile Interface Design

CircleTrust is designed as a calm, privacy-first mobile experience for adults who want to form small, verified local circles for meaningful offline friendship. The interface assumes **mobile portrait orientation in a 9:16 layout** and **one-handed usage**, with primary actions placed near the lower half of the screen, generous spacing, and concise content hierarchy aligned with mainstream iOS interaction patterns.

## Design Principles

The product should feel quiet, trustworthy, and intentional rather than social, performative, or gamified. Screens should avoid public browsing, follower-style metrics, leaderboards, public profile grids, and exact location references. The app should consistently reinforce three product promises: **verified people**, **private circles**, and **approximate distance only**.

| Principle | Interface Decision | Privacy or Trust Benefit |
|---|---|---|
| Trust before discovery | Verification appears before circle access. | Users understand that membership requires identity checks. |
| Privacy by default | Profiles never show city, exact coordinates, maps, or address-like metadata. | The app honors the core rule that location is only used for matching. |
| Small, stable groups | Circle screens emphasize the active circle rather than endless browsing. | Users focus on relationship-building rather than comparison. |
| Offline readiness | Events use manually entered general meeting points. | Users can coordinate meetups without exposing live or exact locations. |

## Color Choices

The brand palette uses muted earth and ink tones to create a grounded, calm atmosphere. The primary color is **Deep Evergreen `#31584A`**, supported by a warm background and soft slate surfaces. Success and warning colors are intentionally subdued to avoid a game-like feeling.

| Token | Color | Usage |
|---|---:|---|
| Primary | `#31584A` | Primary actions, selected chips, verified accents. |
| Background | `#F7F2EA` | App background for a warm, calm default surface. |
| Surface | `#FFFDF8` | Cards, sheets, message containers, form groups. |
| Foreground | `#17231F` | Main text and high-emphasis labels. |
| Muted | `#6F7973` | Secondary explanations and privacy notes. |
| Border | `#DED7CB` | Card outlines and quiet separators. |
| Success | `#4F7B63` | Verified state and completed RSVP. |
| Warning | `#B17932` | Pending verification and host requirements. |
| Error | `#B65A4B` | Report, block, and validation errors. |

## Screen List

| Screen | Primary Content and Functionality | Layout Notes |
|---|---|---|
| Welcome | Value proposition, privacy statement, email or phone login entry points. | Tall hero card with one primary action near the thumb zone. |
| Authentication | Email or phone input, passcode/password field, signup/login toggle. | Form fields grouped in a rounded surface card; no third-party clutter. |
| Age Gate | Confirms user is 21+ before onboarding continues. | Simple confirmation screen with clear access requirement. |
| Identity Verification | Upload ID, capture/upload selfie, verification status. | Two large document/selfie cards with pending, verified, or action-needed states. |
| Onboarding Questionnaire | Age range, interests, goals, personality, availability. | Step-based chip selection with progress indicator and calm helper text. |
| Privacy Location Consent | Explains that location is used only for matching and never shown exactly. | Explicit privacy promise before location capture; includes approximate-distance examples. |
| Home / Match Status | Current verification state, onboarding completion, circle search status. | Summary cards stacked vertically with the next recommended action. |
| Active Circle | Members list, verified badges, approximate distance ranges, circle locked status. | No maps, no city names, no exact locations; member rows use first names only. |
| Circle Chat | Real-time style group chat, compose box, safety reminder. | Messages are grouped in a clean conversation view with minimal decoration. |
| Events | Upcoming meetups, RSVP controls, event creation. | Event cards show title, date/time, and manually entered general meeting point. |
| Create Event | Title, date/time, general meeting point, notes. | Bottom-oriented save action; no auto-location picker. |
| Safety | Report user, block user, privacy rules. | Clear destructive actions and reassurance that reports are private. |
| Membership | Free tier, premium benefits, paid group creation with host verification requirement. | Transparent monetization cards without urgency tactics. |
| Profile | First name, age range, interests, goals, personality, bio, verification badge. | No visible location fields; editing is limited to non-sensitive profile fields. |

## Key User Flows

The onboarding flow starts with an adult access check and then builds trust before matching. A user opens the app, signs up with email or phone, confirms they are 21 or older, submits ID and selfie verification, completes the questionnaire, grants location for matching, and then enters a circle search state. When enough compatible verified users are found, the user is placed into one active circle.

The circle flow centers on relationship-building. A user opens the Home screen, sees that a private circle is ready, taps into the Circle screen, reviews member first names, verified badges, and approximate distance ranges, then moves into chat or events. The user can participate without ever seeing exact coordinates, neighborhoods, cities, or maps.

The event flow supports offline connection while protecting location privacy. A verified circle member taps Events, creates a meetup with a title, date/time, and manually entered general meeting point such as “coffee shop near the park entrance,” then circle members RSVP. The app avoids automatic location sharing for event creation.

The safety flow is always accessible. From member rows, chat, and profile surfaces, a user can report or block another member. Reports and blocks should be direct, calm, and private, with no public confrontation or visible social scoring.

## Navigation Structure

CircleTrust should use a small tab bar to avoid social-media-style browsing. The MVP tab structure is **Home**, **Circle**, **Chat**, **Events**, and **Profile**. Safety and membership can be reached from Profile and contextual overflow actions. Authentication, verification, onboarding, and event creation are presented as focused stack screens rather than tabs.

## Data Visibility Rules

| Data Type | Stored or Used | Visible to Other Users | Interface Rule |
|---|---|---|---|
| Exact coordinates | Used for server-side matching. | Never visible. | Do not render maps, pins, addresses, city names, or coordinates. |
| Approximate distance range | Derived from distance. | Visible in member list. | Show ranges such as “within 1–3 miles.” |
| First name | Profile display. | Visible within active circle only. | Use first names only in member rows. |
| Age range | Matching and profile. | Visible only where needed. | Do not display exact age. |
| Verification status | Safety and access. | Visible as a badge. | Use “Verified” or “Pending,” never raw document data. |
| ID and selfie files | Verification only. | Never visible. | Show only upload status and verification state. |

## Implementation Notes

The initial MVP should provide realistic, end-to-end product behavior with deterministic sample data and backend-ready structures. The interface should be implemented with reusable cards, chips, status badges, safe-area-aware screens, and tappable states that avoid dead ends. Backend schema and API work should support profiles, verification records, private circles, memberships, messages, events, RSVPs, reports, blocks, subscriptions, and privacy-preserving matching.

## References

No external sources were required for this design plan because it is derived from the user-provided product requirements and the initialized project template.
