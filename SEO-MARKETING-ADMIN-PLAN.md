# Alopen — SEO Strategy, Marketing Plan & Admin Dashboard Plan

**Created:** April 30, 2026
**Status:** DRAFT — Awaiting Mehul's approval before implementation
**GitHub:** https://github.com/Mehulpython/alopen
**Domain:** alopen.io (configured in metadata, not yet verified)
**Stack:** Next.js 16, Prisma, PostgreSQL, Chrome/Firefox Extension, Expo Mobile

---

## 📊 Current State

| Area | Status |
|------|--------|
| **Website** | Landing page with hero, features, how-it-works, pricing, FAQ |
| **SEO Basics** | ✅ Metadata, Open Graph, Twitter Cards — ❌ No sitemap, no robots.txt, no JSON-LD |
| **Blog** | ❌ None |
| **Admin Dashboard** | ❌ None |
| **Browser Extension** | ✅ Chrome MV3 + Firefox MV2 built |
| **Mobile App** | ✅ Expo/React Native started |
| **Analytics** | ❌ No GA4, Search Console, or tracking |
| **Tests** | ✅ Unit, API, and E2E test directories |
| **CI/CD** | ❌ No GitHub Actions workflows |
| **Database** | 15 models (User, Session, Vault, Credential, Team, etc.) |
| **API** | 17 endpoints across auth, credentials, vault, aliases, device, sync |
| **Domain** | alopen.io configured but status unknown |

---

# PART 1: Technical SEO

## 1.1 Missing SEO Infrastructure (MUST DO)

### Sitemap & Robots
- [ ] Create `src/app/sitemap.ts` — include all public pages + blog + tools
- [ ] Create `src/app/robots.ts` — allow public pages, block dashboard/api/admin

### Structured Data (JSON-LD)
- [ ] **Organization** schema on homepage
- [ ] **SoftwareApplication** schema (ratings, pricing, OS, browser extension)
- [ ] **FAQPage** schema matching landing page FAQs
- [ ] **HowTo** schema for "how to set up a password manager" guides
- [ ] **WebApplication** schema
- [ ] **BreadcrumbList** on all pages

### Missing Assets
- [ ] OG image (1200×630px) — branded, for social sharing
- [ ] Favicon (SVG exists, need ICO/PNG fallbacks)
- [ ] apple-touch-icon for mobile bookmarks
- [ ] manifest.json for PWA

### Core Web Vitals
- [ ] Optimize framer-motion imports (tree-shake unused animations)
- [ ] Add `loading="lazy"` to below-fold images
- [ ] Preconnect to external resources

## 1.2 Enhanced Metadata

Current metadata is basic. Need:
- [ ] Template-based titles: `%s | Alopen`
- [ ] Canonical URLs on every page
- [ ] Keyword-rich descriptions per page
- [ ] hreflang tags when i18n is ready

---

# PART 2: Content SEO Strategy

## 2.1 Keyword Strategy

**Tier 1 — High Volume, Competitive (long-term target)**
| Keyword | Monthly Search Volume | Intent |
|---------|----------------------|--------|
| password manager | 246K | Transactional |
| best password manager | 110K | Commercial |
| free password manager | 60K | Transactional |
| password generator | 201K | Transactional |
| auto fill password | 22K | Transactional |

**Tier 2 — Medium Volume, Lower Competition (target first)**
| Keyword | Monthly Volume | Intent |
|---------|---------------|--------|
| how to manage passwords | 6.5K | Informational |
| password manager with auto signup | 1.2K | Transactional |
| secure password sharing | 4.8K | Transactional |
| encrypted password vault | 3.1K | Transactional |
| browser extension password manager | 5.2K | Transactional |
| credential manager app | 2.4K | Transactional |

**Tier 3 — Long-tail (target immediately)**
| Keyword | Monthly Volume | Intent |
|---------|---------------|--------|
| how to auto fill signup forms | 1.8K | Informational |
| password manager with email aliases | 890 | Transactional |
| best free password manager 2026 | 8.1K | Commercial |
| is it safe to save passwords in browser | 5.4K | Informational |
| password manager vs browser autofill | 3.2K | Informational |
| how to share passwords securely | 6.7K | Informational |

## 2.2 Blog Content Calendar (First 20 Articles)

**Launch Week:**
1. "How Password Managers Work: The Complete Guide" (2,500 words)
2. "Alopen vs 1Password vs Bitwarden: Which is Best in 2026?" (3,000 words)
3. "Why You Should Never Save Passwords in Your Browser" (2,000 words)
4. "How to Auto-Fill Signup Forms on Any Website" (1,800 words)
5. "The Complete Guide to Secure Password Sharing" (2,200 words)

**Month 1:**
6. "10 Best Free Password Managers in 2026" — listicle with Alopen
7. "How Strong Should Your Password Be? (Calculator + Guide)" — tool + content
8. "What Is AES-256 Encryption? Explained Simply" — trust building
9. "How to Create Email Aliases for Every Account" — feature highlight
10. "Password Manager Security: How to Verify Your App is Safe" — trust

**Month 2:**
11. "Alopen vs LastPass: Feature-by-Feature Comparison"
12. "How to Generate Unbreakable Passwords (That You Don't Need to Remember)"
13. "The Hidden Cost of Data Breaches: Are Your Passwords Compromised?"
14. "How to Set Up Alopen Browser Extension in 60 Seconds" — tutorial
15. "Team Password Management: A Guide for Small Businesses"

**Month 3:**
16. "Password Manager for Families: Keeping Everyone Safe Online"
17. "How Auto-Signup Works: Never Fill Another Form" — unique feature
18. "Dark Web Monitoring: How to Check If Your Credentials Were Leaked"
19. "Browser Autofill vs Password Manager: What's the Difference?"
20. "Enterprise Password Management: SSO, RBAC, and Compliance"

## 2.3 Programmatic SEO Pages

**`/tools/password-generator`** — Free password generator tool (interactive)
- Configurable length, character types, strength meter
- Link magnet, ranks for "password generator" (201K/month)

**`/tools/breach-checker`** — Have I Been Pwned-style checker
- Check if email appears in known breaches (using HIBP API or local DB)
- Link magnet + trust builder

**`/tools/password-strength-checker`** — Real-time strength analysis
- Entropy calculation, crack-time estimation, suggestions
- Ranks for "password strength" (49K/month)

**`/compare/[competitor]`** — Comparison landing pages:
- `/compare/1password` — "Alopen vs 1Password"
- `/compare/bitwarden` — "Alopen vs Bitwarden"
- `/compare/lastpass` — "Alopen vs LastPass"
- `/compare/dashlane` — "Alopen vs Dashlane"
- `/compare/chrome-passwords` — "Alopen vs Chrome Password Manager"

**`/for/[use-case]`** — Use-case landing pages:
- `/for/teams` — "Password Manager for Teams"
- `/for/families` — "Password Manager for Families"
- `/for/enterprise` — "Enterprise Password Management"
- `/for/developers` — "Password Manager for Developers"
- `/for/small-business` — "Small Business Password Manager"

## 2.4 Blog Infrastructure

- [ ] `/blog` listing page with categories, search, pagination
- [ ] `/blog/[slug]` individual posts with TOC, share buttons, related posts
- [ ] Blog categories: Security, Guides, Comparisons, Features, News
- [ ] RSS feed for subscribers
- [ ] Email newsletter signup on every blog post

---

# PART 3: Marketing Strategy

## 3.1 Target Audience

| Segment | Size | Priority |
|---------|------|----------|
| Privacy-conscious individuals | Large | P1 |
| Tech professionals / developers | Large | P1 |
| Small business teams | Medium | P2 |
| Families | Medium | P2 |
| Enterprise / large teams | Large | P3 |

## 3.2 Competitor Positioning

**Alopen's unique differentiators:**
1. **Auto-signup** — No other PM auto-generates accounts (unique feature)
2. **Email aliases built-in** — Unique aliases per site (ProtonPass does this, most don't)
3. **Free tier is generous** — No ads, core features free
4. **Browser extension + Mobile** — Full ecosystem

**Competitive landscape:**
| Competitor | Users | Revenue | Key Weakness |
|-----------|-------|---------|-------------|
| 1Password | 15M+ | $300M+ | Expensive, no free tier |
| Bitwarden | 10M+ | $100M+ | UI feels dated |
| LastPass | 33M+ | Acquired | Multiple breaches |
| Dashlane | 15M+ | $100M+ | Expensive, heavy app |
| ProtonPass | 5M+ | Growing | Limited features |
| Chrome PM | Billions | Free | No encryption, no sharing |

## 3.3 Channel Strategy

### Product Hunt Launch (Priority 1)
- Target: Top 5 Product of the Day
- Prepare: demo GIF, screenshots, maker comment, 3-day support plan
- Angle: "The password manager that creates accounts FOR you"

### Hacker News (Priority 1)
- "Show HN: Alopen — Password manager that auto-signs up for websites"
- Tech audience loves security tools
- Prepare detailed technical writeup on encryption

### Reddit Marketing
- r/security, r/privacy, r/webdev, r/sysadmin, r/selfhosted
- NOT direct promotion — share educational content
- "I built an open-source password manager with auto-signup"
- Answer questions in weekly threads

### YouTube / Video Content
- **Extension demo video** — 60-second "how it works"
- **Comparison videos** — "I switched from 1Password to Alopen"
- **Security deep-dives** — "How AES-256 actually works"

### Developer Communities
- Dev.to articles on security, encryption
- Hashnode blog posts
- Indie Hackers community
- Twitter/X #buildinpublic thread

### Partnerships
- Cybersecurity bloggers and YouTubers
- Privacy advocates (EFF, privacy-focused creators)
- Tech podcast appearances
- University cybersecurity programs

## 3.4 Pricing Strategy

Current tiers from schema:
| Plan | Price | Features |
|------|-------|----------|
| **Free** | $0 | Unlimited credentials, 1 device, basic autofill |
| **Pro** | $4.99/mo | Email aliases, breach monitoring, sharing, priority sync |
| **Family** | $7.99/mo | Up to 5 members, shared vaults, family dashboard |
| **Business** | $9.99/user/mo | SSO, RBAC, team vaults, admin dashboard, audit logs |

## 3.5 Growth Metrics (6-Month Targets)

| Metric | Month 3 | Month 6 |
|--------|---------|---------|
| Website organic traffic | 3,000/mo | 15,000/mo |
| Extension installs | 1,000 | 10,000 |
| Signups | 500 | 5,000 |
| Free → Paid conversion | 3% | 5% |
| Blog articles | 20 | 40 |
| Domain Authority | 15 | 25 |

---

# PART 4: Admin Dashboard (DETAILED PLAN)

## 4.1 Overview

The admin dashboard is the control center for Alopen operations. It provides visibility into users, credentials, subscriptions, security events, and system health. Accessible at `/admin/*` with JWT-based admin auth and role-based access control.

## 4.2 Admin Authentication

### Admin Model (New Prisma Model)
```prisma
model Admin {
  id          String   @id @default(uuid())
  email       String   @unique
  passwordHash String
  name        String
  role        AdminRole @default(VIEWER)
  lastLoginAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  sessions    AdminSession[]
  auditLogs   AdminAuditLog[]
  @@map("admins")
}

model AdminSession {
  id        String   @id @default(uuid())
  adminId   String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  admin     Admin    @relation(fields: [adminId], references: [id], onDelete: Cascade)
  @@map("admin_sessions")
}

enum AdminRole {
  SUPER_ADMIN
  ADMIN
  VIEWER
}
```

### Auth Flow
1. `POST /api/v1/admin/auth/login` — email + password → JWT (httpOnly cookie)
2. Middleware checks admin JWT on every `/admin/*` route (except `/admin/login`)
3. Role-based access: SUPER_ADMIN (all), ADMIN (most), VIEWER (read-only)

## 4.3 Dashboard Pages (18 Pages)

### Page 1: Overview (`/admin`)
**Purpose:** High-level metrics at a glance

**Metrics Cards (Top Row):**
| Metric | Description |
|--------|-------------|
| Total Users | Count + trend (vs last 30 days) |
| Active Users (DAU/MAU) | Users who logged in today/this month |
| Total Credentials | Across all users |
| Revenue (MRR) | Monthly recurring revenue from subscriptions |
| Extension Installs | Chrome + Firefox installs |
| Health Score Avg | Average vault health score across users |

**Charts:**
- User signups over time (line chart, 30-day)
- Credential creation over time (line chart)
- Plan distribution (pie chart: Free/Pro/Family/Business)
- Revenue trend (bar chart, monthly)

**Quick Actions:**
- Recent activity feed (last 20 events)
- System alerts (failed migrations, high error rates)

---

### Page 2: Users (`/admin/users`)
**Purpose:** User management

**Table Columns:** Avatar, Name, Email, Plan, Credentials Count, Health Score, Last Login, Created, Status (active/suspended)

**Features:**
- Search by name/email
- Filter by plan, status, date range
- Sort by any column
- Click user → user detail modal with:
  - Full profile info
  - Credential count + vault health
  - Login history (last 10 sessions)
  - Subscription details
  - Audit log for this user
- Actions: Suspend, Delete, Upgrade/Downgrade plan, Send email

---

### Page 3: User Detail (`/admin/users/[id]`)
**Purpose:** Deep-dive into a specific user

**Sections:**
- Profile card (email, plan, created, last login)
- Credential stats (total, strong, weak, compromised, reused)
- Session history table
- Email aliases list
- Audit log (filtered to this user)
- Subscription/payment details
- Team memberships (if any)
- Admin actions (suspend, delete, plan change)

---

### Page 4: Credentials (`/admin/credentials`)
**Purpose:** Monitor credential activity (NO plaintext access)

**Important:** Admins should NEVER see decrypted passwords. This page shows metadata only.

**Table:** Site Name, Site URL, Category, Strength Score, Compromised Status, User, Created, Last Used

**Features:**
- Filter by strength (strong/weak/compromised)
- Filter by site category
- Bulk actions: Flag compromised, notify users
- Stats bar: Total, Strong %, Weak %, Compromised %

---

### Page 5: Security (`/admin/security`)
**Purpose:** Security monitoring and breach response

**Sections:**
- **Breach Alerts:** Users with compromised credentials (linked to HIBP data)
  - Table: User, Breached Site, Data Types Exposed, Detected Date, Status (notified/resolved)
  - Actions: Notify user, Force password reset, Suspend account
- **Failed Login Attempts:** Recent failed logins with IP, device, timestamp
  - Auto-flag IPs with >10 failures in 1 hour
- **Suspicious Activity:** New device logins, unusual credential access patterns
- **Security Score:** Platform-wide security metrics
  - % users with 2FA
  - % credentials that are strong
  - Average vault health score
  - Credentials not rotated in >90 days

---

### Page 6: Subscriptions (`/admin/subscriptions`)
**Purpose:** Revenue and subscription management

**Metrics Cards:**
- MRR (Monthly Recurring Revenue)
- Total subscribers (by plan)
- Churn rate
- Average revenue per user (ARPU)

**Table:** User, Plan, Status (active/past_due/canceled), Current Period End, Amount, Stripe Customer ID

**Features:**
- Filter by plan, status
- View Stripe integration status
- Refund/credit management
- Plan upgrade/downgrade actions

---

### Page 7: Analytics (`/admin/analytics`)
**Purpose:** Business intelligence

**Charts:**
- User growth (daily/weekly/monthly cohorts)
- Retention curves (D1, D7, D30)
- Credential creation per user (engagement metric)
- Extension usage (daily active extension users)
- Feature adoption (which features are used most)
- Geographic distribution of users
- Device/browser breakdown

**Date Range Selector:** 7d, 30d, 90d, 1y, custom

---

### Page 8: Extension Analytics (`/admin/analytics/extension`)
**Purpose:** Browser extension performance

**Metrics:**
- Active installs (Chrome + Firefox)
- Daily active extension users
- Autofill success rate
- Form detection rate
- Crash reports
- Version distribution

**Table:** Version, Install Count, Active Users, Error Rate

---

### Page 9: Email Aliases (`/admin/aliases`)
**Purpose:** Email alias management

**Table:** Alias, Domain, Forward To, User, Emails Received, Active, Created

**Features:**
- Domain management (add/remove alias domains)
- Alias usage stats
- Bounce tracking
- Filter by domain, user, active status

---

### Page 10: Teams (`/admin/teams`)
**Purpose:** Team/enterprise management

**Table:** Team Name, Slug, Plan, Owner, Member Count, Vault Count, Created

**Features:**
- Click team → team detail with members, vaults, activity
- SSO configuration status
- Team plan management
- Member management

---

### Page 11: Sharing (`/admin/sharing`)
**Purpose:** Monitor credential sharing activity

**Table:** Credential, Shared By, Shared With, Permission, Expires, Created

**Features:**
- Active shares count
- Expired shares cleanup
- Flag unusual sharing patterns (mass sharing, sharing with many users)

---

### Page 12: Audit Log (`/admin/audit-log`)
**Purpose:** Complete activity trail

**Table:** Timestamp, User, Action, Resource, IP Address, User Agent, Details

**Filterable by:**
- Action type (login, logout, credential.create, credential.delete, share, etc.)
- User
- Date range
- IP address
- Resource type

**Export:** CSV export for compliance

---

### Page 13: Email (`/admin/email`)
**Purpose:** Email campaign management

**Features:**
- Email templates: Welcome, Password Reset, Breach Alert, Plan Upgrade
- Send bulk emails to user segments
- Email queue and delivery status
- Unsubscribe management

---

### Page 14: Content (`/admin/content`)
**Purpose:** Blog and landing page content management

**Features:**
- Blog post editor (create, edit, publish, unpublish)
- Draft/Published/Scheduled states
- SEO metadata editor per post
- Content calendar view
- Landing page A/B test variants

---

### Page 15: Settings (`/admin/settings`)
**Purpose:** Platform configuration

**Sections:**
- **General:** App name, URL, support email
- **Authentication:** JWT expiry, password requirements, 2FA settings
- **Security:** Encryption settings, breach check frequency, rate limits
- **Email:** SMTP config, alias domains
- **Extensions:** Version numbers, update channels, feature flags
- **Plans:** Pricing, feature gates per plan
- **Feature Flags:** Toggle features on/off per plan

---

### Page 16: System (`/admin/system`)
**Purpose:** Infrastructure health

**Metrics:**
- Server uptime
- Database connection pool status
- API response times (p50, p95, p99)
- Error rates (4xx, 5xx)
- Active connections
- Memory/CPU usage

**Actions:**
- Clear caches
- Run database migrations
- View application logs
- Restart services

---

### Page 17: Exports (`/admin/exports`)
**Purpose:** Data export for compliance and analysis

**Export Types:**
- Users CSV
- Credentials metadata CSV
- Audit log CSV
- Revenue report
- Security report
- Custom date-range exports

---

### Page 18: Login (`/admin/login`)
**Purpose:** Admin authentication

**Fields:** Email + Password
**Security:**
- Rate limited (5 attempts, then 15-min lockout)
- 2FA optional (TOTP)
- Session timeout after 8 hours
- IP allowlist option

---

## 4.4 Admin API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/admin/auth/login` | Admin login |
| POST | `/api/v1/admin/auth/logout` | Admin logout |
| GET | `/api/v1/admin/auth/me` | Current admin |

### Dashboard
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/stats` | Overview metrics |
| GET | `/api/v1/admin/stats/chart` | Chart data (signups, revenue, etc.) |

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/users` | List users (paginated, searchable) |
| GET | `/api/v1/admin/users/[id]` | User detail |
| PATCH | `/api/v1/admin/users/[id]` | Update user (plan, status) |
| DELETE | `/api/v1/admin/users/[id]` | Delete user |

### Security
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/security/breaches` | Breach alerts |
| GET | `/api/v1/admin/security/failed-logins` | Failed login attempts |
| POST | `/api/v1/admin/security/force-reset/[userId]` | Force password reset |

### Subscriptions
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/subscriptions` | List subscriptions |
| PATCH | `/api/v1/admin/subscriptions/[id]` | Update subscription |

### Audit
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/audit-log` | Audit entries (paginated, filterable) |

### System
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/admin/system/health` | System health metrics |
| GET | `/api/v1/admin/system/logs` | Application logs |

### Exports
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/admin/exports/users` | Export users CSV |
| POST | `/api/v1/admin/exports/audit` | Export audit log CSV |
| POST | `/api/v1/admin/exports/revenue` | Export revenue report |

---

## 4.5 Admin Dashboard UI Design

**Layout:** Sidebar navigation (collapsible) + main content area

**Sidebar Sections:**
```
🏠 Overview
📊 Analytics
   ├── Dashboard
   └── Extension

👥 Users
   ├── All Users
   └── Teams

🔐 Security
   ├── Breaches
   ├── Failed Logins
   └── Sharing

💰 Subscriptions

📧 Email Aliases

📋 Audit Log

📝 Content
   ├── Blog Posts
   └── Landing Pages

⚙️ Settings

🖥️ System

📤 Exports
```

**Design System:**
- Use existing Alopen purple/pink gradient theme
- Dark mode by default (security products should feel secure)
- Clean, data-dense layout
- Responsive for tablet (admins may use iPads)
- Toast notifications for actions
- Confirmation modals for destructive actions

---

# PART 5: Implementation Order

## Phase 1: SEO Foundation (Week 1)
1. Sitemap.ts + robots.ts
2. JSON-LD structured data (Organization, SoftwareApplication, FAQ)
3. OG image
4. Enhanced metadata on all pages
5. Google Analytics 4 setup
6. Google Search Console verification

## Phase 2: Content Infrastructure (Week 1-2)
1. Blog infrastructure (listing + post pages)
2. First 5 blog posts written
3. Free tools (password generator, strength checker)
4. Comparison pages (vs 1Password, vs Bitwarden, vs LastPass)
5. Use-case pages (/for/teams, /for/families, etc.)

## Phase 3: Admin Dashboard (Week 2-3)
1. Admin auth system (login, sessions, middleware)
2. Overview page with real metrics
3. Users management page
4. Credentials monitoring page
5. Security/breach page
6. Subscriptions page
7. Analytics charts page
8. Audit log page
9. Settings page
10. System health page
11. Remaining pages (email aliases, teams, sharing, content, exports)

## Phase 4: Marketing Launch (Week 3-4)
1. Product Hunt launch preparation
2. Hacker News Show HN post
3. Reddit posts in security/privacy communities
4. Demo video for YouTube/social
5. Press outreach

---

## ⚠️ Dependencies / Blockers

1. **Domain (alopen.io)** — Need to verify if it's active or parked
2. **Database** — Need PostgreSQL running for admin dashboard
3. **Stripe integration** — For subscription management in admin
4. **Deployment** — No CI/CD pipeline yet, no hosting configured

---

## 🏁 Questions for Mehul (Required Before Starting)

1. **Domain:** Is alopen.io active? Any hosting set up?
2. **Budget:** What's the marketing budget?
3. **Admin users:** Who should have admin access? Just you or a team?
4. **Priority:** Start with SEO infrastructure or admin dashboard?
5. **Blog content:** Should I write the first batch of articles or focus on infrastructure?
6. **CI/CD:** Want me to set up GitHub Actions for deployment?
7. **Free tools:** Password generator first, or breach checker?
8. **Admin design:** Dark mode or light mode?

---

*Plan created by Abe — April 30, 2026. Awaiting approval.*
