#!/usr/bin/env node
/**
 * Seed Students & Test Results Script for Adaptive Smart CyberLab
 *
 * This script populates the MySQL database with:
 * - 1,000 Students from the Users_Data dataset
 * - 19,821 Test Results (challenge_attempts) from the Test_Results dataset
 *
 * Prerequisites:
 *   - Run seed-database.mjs first (to seed categories & questions)
 *   - DATABASE_URL must be set in .env
 *   - seed_students.json and seed_test_results.json must exist
 *
 * Usage: node seed-students.mjs
 */
import { readFileSync } from "fs";
import { createConnection } from "mysql2/promise";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error(
    "❌ DATABASE_URL is not set. Please create a .env file with DATABASE_URL."
  );
  process.exit(1);
}

function parseDbUrl(url) {
  const match = url.match(/mysql:\/\/([^:]+):([^@]*)@([^:]+):(\d+)\/(.+)/);
  if (!match) throw new Error("Invalid DATABASE_URL format");
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: parseInt(match[4]),
    database: match[5].split("?")[0],
  };
}

async function main() {
  const dbConfig = parseDbUrl(DATABASE_URL);
  console.log(
    `🔌 Connecting to MySQL at ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}...`
  );
  const useSsl = process.env.DB_SSL === "true";

  const conn = await createConnection({
    ...dbConfig,
    multipleStatements: true,
    connectTimeout: 30000,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  console.log("✅ Connected to database");

  // ============================================
  // STEP 1: Seed 1,000 Students
  // ============================================
  console.log("\n📚 Step 1: Seeding 1,000 students...");

  const studentsData = JSON.parse(
    readFileSync(join(__dirname, "seed_students.json"), "utf-8")
  );

  // Check if students already exist
  const [existingUsers] = await conn.execute(
    'SELECT COUNT(*) as count FROM users WHERE openId LIKE "student%"'
  );
  if (existingUsers[0].count > 0) {
    console.log(
      `⚠️  Found ${existingUsers[0].count} existing students. Skipping student seeding.`
    );
  } else {
    let studentCount = 0;
    const batchSize = 100;

    for (let i = 0; i < studentsData.length; i += batchSize) {
      const batch = studentsData.slice(i, i + batchSize);
      const values = batch
        .map(
          s =>
            `(${s.externalId}, '${s.openId}', '${s.name.replace(/'/g, "\\'")}', '${s.email}', 'local', '${s.role}', ${s.totalPoints}, ${s.level}, ${s.rank}, ${s.skillLevel}, ${s.completedChallenges}, '${s.createdAt}', '${s.createdAt}', '${s.createdAt}')`
        )
        .join(",\n");

      await conn.execute(`
        INSERT INTO users (id, openId, name, email, loginMethod, role, totalPoints, currentLevel, \`rank\`, skillLevel, completedChallenges, createdAt, updatedAt, lastSignedIn) 
        VALUES ${values}
      `);

      studentCount += batch.length;
      process.stdout.write(
        `\r   Inserted ${studentCount}/${studentsData.length} students...`
      );
    }
    console.log(`\n✅ Seeded ${studentCount} students`);
  }

  // ============================================
  // STEP 2: Seed 19,821 Test Results
  // ============================================
  console.log(
    "\n📊 Step 2: Seeding 19,821 test results (challenge_attempts)..."
  );

  const resultsData = JSON.parse(
    readFileSync(join(__dirname, "seed_test_results.json"), "utf-8")
  );

  // Check if results already exist
  const [existingAttempts] = await conn.execute(
    "SELECT COUNT(*) as count FROM challenge_attempts"
  );
  if (existingAttempts[0].count > 0) {
    console.log(
      `⚠️  Found ${existingAttempts[0].count} existing attempts. Skipping test results seeding.`
    );
  } else {
    let resultCount = 0;
    const batchSize = 200;

    for (let i = 0; i < resultsData.length; i += batchSize) {
      const batch = resultsData.slice(i, i + batchSize);
      const values = batch
        .map(
          r =>
            `(${r.userId}, ${r.categoryId}, ${r.level}, ${r.totalQuestions}, ${r.correctAnswers}, ${r.accuracy}, ${r.totalTime}, ${r.avgTimePerQuestion}, ${r.totalHints}, ${r.avgHintsPerQuestion}, ${r.totalAttempts}, ${r.score}, ${r.pointsEarned}, ${r.passed}, '${r.completedAt}', '${r.completedAt}')`
        )
        .join(",\n");

      await conn.execute(`
        INSERT INTO challenge_attempts (userId, categoryId, level, totalQuestions, correctAnswers, accuracy, totalTime, avgTimePerQuestion, totalHints, avgHintsPerQuestion, totalAttempts, score, pointsEarned, passed, completedAt, createdAt) 
        VALUES ${values}
      `);

      resultCount += batch.length;
      process.stdout.write(
        `\r   Inserted ${resultCount}/${resultsData.length} test results...`
      );
    }
    console.log(`\n✅ Seeded ${resultCount} test results`);
  }

  // ============================================
  // STEP 3: Update user stats based on test results
  // ============================================
  console.log("\n🔄 Step 3: Updating user statistics...");

  await conn.execute(`
    UPDATE users u
    SET 
      u.completedChallenges = (SELECT COUNT(*) FROM challenge_attempts ca WHERE ca.userId = u.id),
      u.totalPoints = (SELECT COALESCE(SUM(ca.pointsEarned), 0) FROM challenge_attempts ca WHERE ca.userId = u.id)
    WHERE u.id IN (SELECT DISTINCT userId FROM challenge_attempts)
  `);

  console.log("✅ Updated user statistics");

  // ============================================
  // Summary
  // ============================================
  const [userCount] = await conn.execute("SELECT COUNT(*) as count FROM users");
  const [questionCount] = await conn.execute(
    "SELECT COUNT(*) as count FROM questions"
  );
  const [attemptCount] = await conn.execute(
    "SELECT COUNT(*) as count FROM challenge_attempts"
  );

  console.log("\n🎉 Database seeding complete!");
  console.log("   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`   👤 Users:             ${userCount[0].count}`);
  console.log(`   📝 Questions:         ${questionCount[0].count}`);
  console.log(`   🎯 Challenge Attempts: ${attemptCount[0].count}`);
  console.log("   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  await conn.end();
}

main().catch(err => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
