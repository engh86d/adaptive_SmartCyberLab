import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const conn = await mysql.createConnection(process.env.DATABASE_URL);
const [rows] = await conn.execute(
  "SELECT id, name, email, role, passwordHash FROM users WHERE email = 'engh86d@hotmail.com'"
);

if (rows.length === 0) {
  console.log('❌ Admin not found! Recreating...');
  
  // Recreate admin
  const hash = await bcrypt.hash('Huda 1986@', 10);
  await conn.execute(
    `INSERT INTO users (openId, name, email, passwordHash, loginMethod, role, totalPoints, currentLevel, \`rank\`, skillLevel, completedChallenges, createdAt, updatedAt, lastSignedIn)
     VALUES (?, ?, ?, ?, 'local', 'admin', 0, 1, 1, 0.0, 0, NOW(), NOW(), NOW())`,
    ['admin-engh86d-2', 'Admin', 'engh86d@hotmail.com', hash]
  );
  console.log('✅ Admin recreated');
} else {
  const user = rows[0];
  console.log('Found user:', user.id, user.name, user.email, user.role);
  console.log('Hash exists:', !!user.passwordHash);
  
  const match1 = await bcrypt.compare('Huda 1986@', user.passwordHash || '');
  const match2 = await bcrypt.compare('Huda1986@', user.passwordHash || '');
  console.log('Match "Huda 1986@" (with space):', match1);
  console.log('Match "Huda1986@" (no space):', match2);
  
  if (!match1 && !match2) {
    console.log('⚠️ Password mismatch — updating hash...');
    const newHash = await bcrypt.hash('Huda 1986@', 10);
    await conn.execute(
      "UPDATE users SET passwordHash = ?, loginMethod = 'local' WHERE email = 'engh86d@hotmail.com'",
      [newHash]
    );
    console.log('✅ Password hash updated successfully');
    
    // Verify
    const verify = await bcrypt.compare('Huda 1986@', newHash);
    console.log('Verification:', verify ? '✅ OK' : '❌ FAIL');
  }
}

await conn.end();
console.log('Done.');
