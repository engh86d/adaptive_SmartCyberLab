import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// Delete any existing admin
await conn.execute("DELETE FROM users WHERE email = 'engh86d@hotmail.com'");

// Create fresh admin with new password (no space)
const hash = await bcrypt.hash("Huda1986@", 10);

await conn.execute(
  `INSERT INTO users (openId, name, email, passwordHash, loginMethod, role, emailVerified, totalPoints, currentLevel, \`rank\`, skillLevel, completedChallenges, createdAt, updatedAt, lastSignedIn)
   VALUES ('admin-huda-2026', 'Admin', 'engh86d@hotmail.com', ?, 'local', 'admin', 1, 0, 1, 1, 0.0, 0, NOW(), NOW(), NOW())`,
  [hash]
);

// Verify
const [rows] = await conn.execute(
  "SELECT id, name, email, role, passwordHash FROM users WHERE email = 'engh86d@hotmail.com'"
);
const user = rows[0];
const ok = await bcrypt.compare("Huda1986@", user.passwordHash);

console.log("Admin created:", user.email, "| Role:", user.role);
console.log("Password check:", ok ? "✅ OK" : "❌ FAIL");

await conn.end();
