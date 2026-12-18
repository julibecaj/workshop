# WORKSHOP - Application Sitemap

- Version: 1.0
- Status: Approved
- Current frontend scope includes 22 primary interfaces and one supporting MFA walkthrough.

## Public routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Workshop discovery home page | Public |
| `/workshops` | Workshop listing and discovery | Public |
| `/workshops/[slug]` | Workshop details | Public |
| `/about` | About WORKSHOP | Public |
| `/contact` | Contact information | Public |
| `/privacy` | Privacy policy | Public |
| `/terms` | Terms of service | Public |

## Authentication routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/login` | Sign in | Public |
| `/register` | Create an account | Public |
| `/forgot-password` | Request password reset | Public |
| `/reset-password` | Set a new password | Public |

## Account routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/profile` | User profile | Authentication required |
| `/saved` | Saved workshops | Authentication required |
| `/settings` | Account settings | Authentication required |

## Administration routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/admin` | Administration dashboard | Administrator role and MFA required |
| `/admin/workshops` | Manage workshops | Administrator role and MFA required |
| `/admin/workshops/new` | Create a workshop | Administrator role and MFA required |
| `/admin/workshops/[id]/edit` | Edit a workshop | Administrator role and MFA required |
| `/admin/organizers` | Manage organizers | Administrator role and MFA required |
| `/admin/users` | Manage users | Administrator role and MFA required |
| `/admin/messages` | Review contact messages | Administrator role and MFA required |
| `/admin/reports` | Review workshop reports | Administrator role and MFA required |
| `/admin/mfa` | Supporting MFA walkthrough | Simulated setup, challenge and recovery |

## Access requirements

- Visitors can access published workshop information.
- Visitors do not need an account to apply externally.
- Account routes will require authentication.
- Administration routes will require an administrator role and MFA.
- Workshop applications redirect to external organizer platforms.

These access requirements describe planned behavior. Authentication and
authorization are not currently implemented.

## Technical architecture notes

- Next.js App Router route groups do not affect public URLs.
- Workshop details use dynamic slugs.
- Administrative editing uses dynamic IDs.
- Supporting authentication routes such as `/auth/callback` and `/auth/confirm`
  are deferred. Members and administrators will use the same login interface.

## Current implementation status

- Public, authentication, account and administration interfaces use fictional
  data and simulated workflows. The MFA sample grants no privileges.
- Real authentication, authorization and database integrations are deferred.
