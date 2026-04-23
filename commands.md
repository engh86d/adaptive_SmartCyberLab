# CyberLab Commands Reference

This file is a quick command cheat sheet for daily work.
Run all commands from project root:

```bash
cd /Users/hudanael/Desktop/cyberlab
```

## 1) App Run

```bash
pnpm install
pnpm dev
```

Production:

```bash
pnpm build
pnpm start
```

## 2) Code Quality

```bash
pnpm check
pnpm test
pnpm format
```

## 3) Database

Run migrations (Drizzle generate + migrate):

```bash
pnpm db:push
```

Quick DB connectivity + core counts:

```bash
set +H && node <<'NODE'
import 'dotenv/config';
import mysql from 'mysql2/promise';
const conn = await mysql.createConnection(process.env.DATABASE_URL);
const [cat] = await conn.query('SELECT COUNT(*) AS c FROM categories');
const [q] = await conn.query('SELECT COUNT(*) AS c FROM questions');
console.log('COUNTS', { categories: cat[0].c, questions: q[0].c });
await conn.end();
NODE
```

## 4) Seed Data

Main seed:

```bash
node --loader tsx seed-database.mjs
```

Questions generation + seed (Python):

```bash
/Users/hudanael/Desktop/cyberlab/.venv/bin/python generate_questions_dataset.py
/Users/hudanael/Desktop/cyberlab/.venv/bin/python seed_questions.py
```

## 5) Auth and Email Verification

SMTP verify test:

```bash
set +H && node <<'NODE'
import 'dotenv/config';
import nodemailer from 'nodemailer';
const host = process.env.EMAIL_HOST || process.env.SMTP_HOST;
const port = Number(process.env.EMAIL_PORT || process.env.SMTP_PORT || 587);
const user = process.env.EMAIL_USER || process.env.SMTP_USER;
const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
  tls: { rejectUnauthorized: false },
});
await transporter.verify();
console.log('SMTP_VERIFY_OK');
NODE
```

Register test user via API:

```bash
set +H && EMAIL="verify_$(date +%s)@example.com" && \
curl -s -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Verify Student\",\"email\":\"$EMAIL\",\"password\":\"TestPass123\"}"
```

## 6) User/Admin SQL Checks

List admin users:

```bash
set +H && node <<'NODE'
import 'dotenv/config';
import mysql from 'mysql2/promise';
const conn = await mysql.createConnection(process.env.DATABASE_URL);
const [rows] = await conn.query("SELECT email, role FROM users WHERE role='admin' ORDER BY id ASC");
console.log(rows);
await conn.end();
NODE
```

Delete a specific user by email:

```bash
set +H && node <<'NODE'
import 'dotenv/config';
import mysql from 'mysql2/promise';
const target = 'user@example.com';
const conn = await mysql.createConnection(process.env.DATABASE_URL);
await conn.query('DELETE FROM users WHERE email = ?', [target]);
await conn.end();
console.log('Deleted:', target);
NODE
```

## 7) Terminal Shortcuts

Search command history:

```bash
history | grep pnpm
```

Interactive reverse search:

```bash
# Press Ctrl + R in terminal, then type part of command
```
