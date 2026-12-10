# WORKSHOP - Application Sitemap

- Version: 1.0
- Status: Approved
- Total application routes: 20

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
- Supporting authentication routes such as `/auth/callback`, `/auth/confirm`, and
  `/admin/mfa` will be implemented later and are not part of this sitemap.

## Current implementation status

- All current application pages are placeholders.
- Authentication and authorization are not implemented.
- Database integration is not implemented.
- Supabase integration is not implemented.
- Production visual designs are not implemented.
