# اوامر المشروع السريعة (CyberLab)

نفّذ الاوامر من داخل مجلد المشروع:

```bash
cd /Users/hudanael/Desktop/cyberlab
```

## 1) تشغيل المشروع

```bash
pnpm install
pnpm dev
```

تشغيل نسخة الانتاج:

```bash
pnpm build
pnpm start
```

## 2) فحص الكود

```bash
pnpm check
pnpm test
pnpm format
```

## 3) اوامر قاعدة البيانات

تشغيل المايغريشن:

```bash
pnpm db:push
```

فحص سريع لعدد الفئات والاسئلة:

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

## 4) توليد/زرع الاسئلة

```bash
/Users/hudanael/Desktop/cyberlab/.venv/bin/python generate_questions_dataset.py
/Users/hudanael/Desktop/cyberlab/.venv/bin/python seed_questions.py
```

## 5) التحقق من ارسال الايميل (Verification)

فحص SMTP:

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

تسجيل طالب تجريبي:

```bash
set +H && EMAIL="verify_$(date +%s)@example.com" && \
curl -s -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Verify Student\",\"email\":\"$EMAIL\",\"password\":\"TestPass123\"}"
```

## 6) اوامر الادمن والمستخدمين

عرض حسابات الادمن:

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

حذف مستخدم بالايميل:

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

## 7) حفظ الاوامر السابقة من التيرمنل

```bash
history
history | grep pnpm
```

بحث سريع داخل التاريخ:

```text
اضغط Ctrl + R ثم اكتب جزء من الامر
```
