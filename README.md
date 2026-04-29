# Alopen — One Identity for Every Website

Universal identity hub that auto-generates credentials and logs you in everywhere.

## What It Does

- **Auto-signup**: Visit any signup page → Alopen generates username, password, fills the form
- **Auto-login**: Detects login forms, fills saved credentials, optional auto-submit
- **Encrypted vault**: AES-256-GCM encryption for all stored credentials
- **Browser extension**: Chrome (Manifest V3) + Firefox (Manifest V2)
- **Health score**: Password strength analysis, reuse detection, breach monitoring
- **Secure sharing**: Time-limited encrypted links for credential sharing

## Tech Stack

- **Web App**: Next.js 16, TypeScript, Tailwind CSS, Framer Motion
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: JWT + bcrypt (12 rounds), session management
- **Crypto**: AES-256-GCM encryption, PBKDF2 key derivation (600K iterations)
- **Extension**: Chrome MV3 + Firefox MV2 with multi-browser build system

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Setup

```bash
# Clone
git clone https://github.com/Mehulpython/alopen.git
cd alopen

# Install
npm install

# Configure
cp .env.example .env
# Edit .env with your database URL and JWT secret

# Database
npx prisma migrate dev

# Run
npm run dev
```

Open http://localhost:3000

### Browser Extension

```bash
cd extension
node build.js          # Build Chrome + Firefox
node build.js chrome   # Chrome only
```

Load `extension/dist/chrome/` as unpacked extension in Chrome.

## Project Structure

```
alopen/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── login/page.tsx        # Login
│   │   ├── signup/page.tsx       # Signup (2-step)
│   │   ├── dashboard/page.tsx    # Vault dashboard
│   │   └── api/v1/
│   │       ├── auth/             # Signup, login, logout, me
│   │       ├── credentials/      # CRUD + share
│   │       ├── generate/         # Credential generation
│   │       ├── vault/            # Vault management
│   │       └── aliases/          # Email aliases
│   └── lib/
│       ├── auth.ts               # JWT auth + session
│       ├── crypto.ts             # AES-256-GCM encryption
│       └── db.ts                 # Prisma client
├── extension/
│   ├── src/
│   │   ├── background/           # Service worker
│   │   ├── content/              # Form detector + autofill
│   │   ├── popup/                # Extension popup UI
│   │   └── lib/                  # Config + utilities
│   ├── build.js                  # Multi-browser build
│   └── manifest.json             # Chrome MV3
└── prisma/
    └── schema.prisma             # Database schema (15 models)
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/v1/auth/signup | No | Create account |
| POST | /api/v1/auth/login | No | Login |
| POST | /api/v1/auth/logout | Yes | Logout |
| GET | /api/v1/auth/me | Yes | Current user |
| POST | /api/v1/credentials/create | Yes | Create credential |
| GET | /api/v1/credentials/list | Yes | List credentials |
| GET | /api/v1/credentials/[id] | Yes | Get credential |
| PATCH | /api/v1/credentials/[id] | Yes | Update credential |
| DELETE | /api/v1/credentials/[id] | Yes | Delete credential |
| POST | /api/v1/credentials/share | Yes | Share via temp link |
| POST | /api/v1/generate | No | Generate credentials |
| GET | /api/v1/vault | Yes | List vaults |
| GET | /api/v1/aliases | Yes | List email aliases |
| POST | /api/v1/aliases | Yes | Create email alias |

## Security

- All credentials encrypted with AES-256-GCM before database storage
- PBKDF2 key derivation with 600K iterations
- bcrypt password hashing with 12 rounds
- JWT tokens with server-side session validation
- No credentials logged or returned in error responses

## License

MIT
