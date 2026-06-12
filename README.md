# GitHub Profile Analyzer API

A Node.js + Express backend that fetches GitHub user profiles and stores insights in a MySQL database.

## Tech Stack
- Node.js + Express.js
- MySQL (mysql2)
- GitHub Public API

## Setup

### 1. Clone & install
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

### 3. Setup the database
```bash
npm run setup-db
```

### 4. Start the server
```bash
npm run dev   # development
npm start     # production
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/profiles/analyze/:username` | Fetch from GitHub and store |
| GET | `/api/profiles` | List all analyzed profiles |
| GET | `/api/profiles/:username` | Full profile data |
| GET | `/api/profiles/:username/languages` | Language breakdown |
| GET | `/api/profiles/:username/repos` | Top repositories |
| GET | `/api/profiles/:username/scores` | Profile scores |
| DELETE | `/api/profiles/:username` | Delete a profile |

### Re-analyze a profile
Add `?refresh=true` to force re-fetch from GitHub:
```
POST /api/profiles/analyze/torvalds?refresh=true
```

## Database Schema

4 tables: `profiles`, `repositories`, `scores`, `languages`

See `docs/schema.sql` for the full schema.

## Environment Variables

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=***********
DB_NAME=github_analyzer_sathvik
GITHUB_TOKEN=your_github_token   # optional, increases rate limit
```
