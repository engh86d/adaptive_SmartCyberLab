#!/usr/bin/env node
/**
 * Seed Database Script for Adaptive Smart CyberLab
 *
 * This script populates the MySQL database with:
 * - 3 Categories (SQL Injection, Network Security, Digital Forensics)
 * - 1,440 Questions (480 per category, 160 per difficulty level)
 *
 * Usage: node seed-database.mjs
 *
 * Make sure DATABASE_URL is set in your .env file before running.
 */

import { readFileSync } from "fs";
import { createConnection } from "mysql2/promise";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
config();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error(
    "❌ DATABASE_URL is not set. Please create a .env file with DATABASE_URL."
  );
  console.error(
    "   Example: DATABASE_URL=mysql://user:password@localhost:3306/cyberlab"
  );
  process.exit(1);
}

// Parse MySQL URL
function parseMySQLUrl(url) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parseInt(parsed.port) || 3306,
    user: parsed.username,
    password: parsed.password,
    database: parsed.pathname.slice(1),
  };
}

async function seed() {
  console.log("🚀 Starting database seed...\n");

  const dbConfig = parseMySQLUrl(DATABASE_URL);
  const connection = await createConnection({
    ...dbConfig,
    multipleStatements: true,
  });

  try {
    // Step 1: Seed Categories
    console.log("📂 Seeding categories...");
    await connection.execute(`
      INSERT IGNORE INTO categories (name, description, icon, color, totalQuestions) VALUES
      ('SQL Injection', 'Learn to identify and prevent SQL injection attacks, understand parameterized queries, and master database security techniques.', 'Database', '#00F5FF', 480),
      ('Network Security', 'Master network defense strategies, firewall configuration, intrusion detection, and network protocol analysis.', 'Shield', '#8B5CF6', 480),
      ('Digital Forensics', 'Investigate digital evidence, analyze file systems, recover deleted data, and perform incident response.', 'Search', '#F59E0B', 480)
    `);
    console.log("   ✅ 3 categories seeded\n");

    // Step 1.5: Seed practical labs
    console.log("🧪 Seeding practical labs...");
    await connection.execute(`
      INSERT INTO practical_labs (slug, title, description, difficulty, color, instructions, isActive, sortOrder)
      VALUES
      ('sql-injection', 'SQL Injection Lab', 'Practice detecting and exploiting SQL injection vulnerabilities in a safe environment.', 'Medium', '#FFC107', JSON_ARRAY('Read the scenario description carefully.', 'Identify potential injection points in the provided input fields.', 'Craft SQL payloads to extract data or bypass authentication.', 'Document your findings in the answer field.'), true, 1),
      ('network-scanning', 'Network Scanning Lab', 'Learn network reconnaissance techniques using simulated environments.', 'Easy', '#4ECDC4', JSON_ARRAY('Review the network topology provided.', 'Use the simulated scanner to identify open ports.', 'Analyze the services running on discovered hosts.', 'Report your findings with risk assessments.'), true, 2),
      ('forensics', 'Digital Forensics Lab', 'Analyze digital artifacts and recover evidence from simulated incidents.', 'Hard', '#FF6B6B', JSON_ARRAY('Examine the provided disk image metadata.', 'Look for deleted files and recover them.', 'Identify timestamps and user activity.', 'Write a forensic report with your conclusions.'), true, 3)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        description = VALUES(description),
        difficulty = VALUES(difficulty),
        color = VALUES(color),
        instructions = VALUES(instructions),
        isActive = VALUES(isActive),
        sortOrder = VALUES(sortOrder)
    `);
    console.log("   ✅ 3 practical labs seeded\n");

    const [existingQuestionsRows] = await connection.execute(
      "SELECT COUNT(*) as count FROM questions"
    );
    const existingQuestions = Number(existingQuestionsRows[0].count || 0);

    if (existingQuestions > 0) {
      console.log(
        `📝 Questions already seeded (${existingQuestions} rows). Skipping question import.\n`
      );
    } else {
      // Step 2: Load and seed questions
      console.log("📝 Loading questions from seed_data.json...");
      const seedDataPath = join(__dirname, "seed_data.json");
      const seedData = JSON.parse(readFileSync(seedDataPath, "utf-8"));
      console.log(`   Found ${seedData.length} questions\n`);

      // Get category IDs
      const [categories] = await connection.execute(
        "SELECT id, name FROM categories ORDER BY id"
      );
      const categoryMap = {};
      for (const cat of categories) {
        if (cat.name === "SQL Injection") categoryMap[1] = cat.id;
        else if (cat.name === "Network Security") categoryMap[2] = cat.id;
        else if (cat.name === "Digital Forensics") categoryMap[3] = cat.id;
      }

      // Insert questions in batches
      const batchSize = 50;
      let inserted = 0;
      let skipped = 0;

      for (let i = 0; i < seedData.length; i += batchSize) {
        const batch = seedData.slice(i, i + batchSize);
        const validBatch = batch.filter(q => {
          const questionText = String(q.question ?? "").trim();
          const optionA = String(q.optionA ?? "").trim();
          const optionB = String(q.optionB ?? "").trim();
          const optionC = String(q.optionC ?? "").trim();
          const optionD = String(q.optionD ?? "").trim();
          const isQuestionValid =
            questionText.length > 0 && questionText.toLowerCase() !== "nan";
          const areOptionsValid =
            optionA.length > 0 &&
            optionB.length > 0 &&
            optionC.length > 0 &&
            optionD.length > 0;
          return isQuestionValid && areOptionsValid;
        });

        skipped += batch.length - validBatch.length;

        if (validBatch.length === 0) {
          continue;
        }

        const values = validBatch.map(q => [
          q.externalId,
          categoryMap[q.categoryId] || q.categoryId,
          q.challengeId,
          q.level,
          q.title,
          q.question,
          q.optionA,
          q.optionB,
          q.optionC,
          q.optionD,
          q.correctAnswer,
          q.points || 10,
          q.difficulty || (q.level === 1 ? 30 : q.level === 2 ? 60 : 90),
        ]);

        const placeholders = values
          .map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .join(", ");
        const flatValues = values.flat();

        await connection.execute(
          `INSERT INTO questions (externalId, categoryId, challengeId, level, title, question, optionA, optionB, optionC, optionD, correctAnswer, points, difficulty) VALUES ${placeholders}`,
          flatValues
        );

        inserted += validBatch.length;
        process.stdout.write(
          `\r   📊 Progress: ${inserted}/${seedData.length} questions inserted`
        );
      }

      console.log("\n   ✅ Valid questions seeded!\n");
      if (skipped > 0) {
        console.log(
          `   ⚠️ Skipped ${skipped} invalid rows (missing question/options or question="nan")\n`
        );
      }
    }

    // Step 3: Verify
    const [questionCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM questions"
    );
    const [catCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM categories"
    );
    const [labsCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM practical_labs"
    );

    console.log("📊 Database Summary:");
    console.log(`   Categories: ${catCount[0].count}`);
    console.log(`   Labs:       ${labsCount[0].count}`);
    console.log(`   Questions:  ${questionCount[0].count}`);
    console.log("\n✅ Database seeding completed successfully!");
    console.log("\n🚀 You can now start the app with: pnpm dev");
  } catch (error) {
    console.error("\n❌ Error seeding database:", error.message);
    if (error.code === "ER_NO_SUCH_TABLE") {
      console.error('\n💡 Tip: Run "pnpm db:push" first to create the tables.');
    }
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seed();
