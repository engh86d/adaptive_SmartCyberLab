import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const conn = await mysql.createConnection(process.env.DATABASE_URL);

const hash = await bcrypt.hash("Huda 1986@", 10);

// Delete old admins
await conn.execute("DELETE FROM users WHERE role = 'admin'");

// Insert new admin with all required fields
await conn.execute(
  `INSERT INTO users (openId, name, email, passwordHash, loginMethod, role, emailVerified, totalPoints, currentLevel, \`rank\`, skillLevel, completedChallenges, createdAt, updatedAt)
   VALUES (?, ?, ?, ?, 'local', 'admin', 1, 0, 1, 1, 0.0, 0, NOW(), NOW())`,
  ["admin-engh86d", "Admin", "engh86d@hotmail.com", hash]
);

const [rows] = await conn.execute(
  "SELECT id, name, email, role FROM users WHERE email = 'engh86d@hotmail.com'"
);
console.log("✅ Admin created successfully:", rows[0]);
await conn.end();
