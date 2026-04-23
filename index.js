var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/const.ts
var COOKIE_NAME, ONE_YEAR_MS, AXIOS_TIMEOUT_MS, UNAUTHED_ERR_MSG, NOT_ADMIN_ERR_MSG;
var init_const = __esm({
  "shared/const.ts"() {
    "use strict";
    COOKIE_NAME = "app_session_id";
    ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
    AXIOS_TIMEOUT_MS = 3e4;
    UNAUTHED_ERR_MSG = "Please login (10001)";
    NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
  }
});

// drizzle/schema.ts
var schema_exports = {};
__export(schema_exports, {
  categories: () => categories,
  challengeAttempts: () => challengeAttempts,
  contactMessages: () => contactMessages,
  feedbacks: () => feedbacks,
  levelProgression: () => levelProgression,
  placementResults: () => placementResults,
  practicalLabs: () => practicalLabs,
  predictions: () => predictions,
  questionResponses: () => questionResponses,
  questions: () => questions,
  retrainingJobs: () => retrainingJobs,
  users: () => users
});
import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  float,
  boolean,
  json
} from "drizzle-orm/mysql-core";
var users, contactMessages, categories, practicalLabs, questions, placementResults, challengeAttempts, questionResponses, predictions, levelProgression, retrainingJobs, feedbacks;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    users = mysqlTable("users", {
      id: int("id").autoincrement().primaryKey(),
      openId: varchar("openId", { length: 64 }).notNull().unique(),
      name: text("name"),
      email: varchar("email", { length: 320 }),
      passwordHash: varchar("passwordHash", { length: 255 }),
      loginMethod: varchar("loginMethod", { length: 64 }),
      role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
      totalPoints: int("totalPoints").default(0).notNull(),
      currentLevel: int("currentLevel").default(1).notNull(),
      rank: int("rank").default(0).notNull(),
      skillLevel: float("skillLevel").default(0.5).notNull(),
      completedChallenges: int("completedChallenges").default(0).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
      lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
      emailVerified: boolean("emailVerified").default(false).notNull(),
      verificationToken: varchar("verificationToken", { length: 64 }),
      verificationTokenExpiry: timestamp("verificationTokenExpiry"),
      passwordResetToken: varchar("passwordResetToken", { length: 64 }),
      passwordResetExpiry: timestamp("passwordResetExpiry"),
      profileImage: varchar("profileImage", { length: 500 }),
      bio: text("bio"),
      isBlocked: boolean("isBlocked").default(false).notNull()
    });
    contactMessages = mysqlTable("contact_messages", {
      id: int("id").autoincrement().primaryKey(),
      name: varchar("name", { length: 120 }).notNull(),
      email: varchar("email", { length: 320 }).notNull(),
      subject: varchar("subject", { length: 200 }).notNull(),
      message: text("message").notNull(),
      isRead: boolean("isRead").default(false).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    categories = mysqlTable("categories", {
      id: int("id").autoincrement().primaryKey(),
      name: varchar("name", { length: 100 }).notNull().unique(),
      description: text("description"),
      icon: varchar("icon", { length: 50 }),
      color: varchar("color", { length: 20 }),
      totalQuestions: int("totalQuestions").default(0).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    practicalLabs = mysqlTable("practical_labs", {
      id: int("id").autoincrement().primaryKey(),
      slug: varchar("slug", { length: 120 }).notNull().unique(),
      title: varchar("title", { length: 200 }).notNull(),
      description: text("description").notNull(),
      difficulty: mysqlEnum("difficulty", ["Easy", "Medium", "Hard"]).notNull().default("Easy"),
      color: varchar("color", { length: 20 }).notNull().default("#00F5FF"),
      instructions: json("instructions").notNull(),
      isActive: boolean("isActive").notNull().default(true),
      sortOrder: int("sortOrder").notNull().default(0),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    questions = mysqlTable("questions", {
      id: int("id").autoincrement().primaryKey(),
      externalId: int("externalId"),
      categoryId: int("categoryId").notNull(),
      challengeId: int("challengeId").notNull(),
      level: int("level").notNull(),
      // 1=Easy, 2=Medium, 3=Hard
      title: varchar("title", { length: 255 }).notNull(),
      question: text("question").notNull(),
      optionA: text("optionA").notNull(),
      optionB: text("optionB").notNull(),
      optionC: text("optionC").notNull(),
      optionD: text("optionD").notNull(),
      correctAnswer: varchar("correctAnswer", { length: 5 }).notNull(),
      hint: text("hint"),
      points: int("points").default(10).notNull(),
      difficulty: int("difficulty").default(30).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      deletedAt: timestamp("deletedAt")
    });
    placementResults = mysqlTable("placement_results", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      categoryId: int("categoryId").notNull(),
      score: float("score").notNull(),
      totalQuestions: int("totalQuestions").default(5).notNull(),
      correctAnswers: int("correctAnswers").notNull(),
      timeTaken: int("timeTaken").notNull(),
      // seconds
      recommendedLevel: mysqlEnum("recommendedLevel", [
        "Easy",
        "Medium",
        "Hard"
      ]).notNull(),
      chosenLevel: mysqlEnum("chosenLevel", ["Easy", "Medium", "Hard"]).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    challengeAttempts = mysqlTable("challenge_attempts", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      categoryId: int("categoryId").notNull(),
      level: int("level").notNull(),
      totalQuestions: int("totalQuestions").default(10).notNull(),
      correctAnswers: int("correctAnswers").default(0).notNull(),
      accuracy: float("accuracy").default(0).notNull(),
      totalTime: int("totalTime").default(0).notNull(),
      // seconds
      avgTimePerQuestion: float("avgTimePerQuestion").default(0).notNull(),
      totalHints: int("totalHints").default(0).notNull(),
      avgHintsPerQuestion: float("avgHintsPerQuestion").default(0).notNull(),
      totalAttempts: int("totalAttempts").default(0).notNull(),
      score: int("score").default(0).notNull(),
      pointsEarned: int("pointsEarned").default(0).notNull(),
      passed: boolean("passed").default(false).notNull(),
      completedAt: timestamp("completedAt").defaultNow().notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    questionResponses = mysqlTable("question_responses", {
      id: int("id").autoincrement().primaryKey(),
      attemptId: int("attemptId").notNull(),
      userId: int("userId").notNull(),
      questionId: int("questionId").notNull(),
      selectedAnswer: varchar("selectedAnswer", { length: 5 }),
      isCorrect: boolean("isCorrect").default(false).notNull(),
      timeTaken: int("timeTaken").default(0).notNull(),
      // seconds
      hintsUsed: int("hintsUsed").default(0).notNull(),
      attempts: int("attempts").default(1).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    predictions = mysqlTable("predictions", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      attemptId: int("attemptId").notNull(),
      categoryId: int("categoryId").notNull(),
      currentLevel: int("currentLevel").notNull(),
      predictedAction: mysqlEnum("predictedAction", [
        "Easier",
        "Same",
        "Harder"
      ]).notNull(),
      confidence: float("confidence").default(0).notNull(),
      features: json("features"),
      // JSON of 17 features used
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    levelProgression = mysqlTable("level_progression", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      categoryId: int("categoryId").notNull(),
      fromLevel: int("fromLevel").notNull(),
      toLevel: int("toLevel").notNull(),
      reason: varchar("reason", { length: 255 }),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    retrainingJobs = mysqlTable("retraining_jobs", {
      id: int("id").autoincrement().primaryKey(),
      status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
      progress: int("progress").default(0).notNull(),
      // 0-100
      trigger: mysqlEnum("trigger", ["manual", "auto"]).default("manual").notNull(),
      newSamplesSince: int("newSamplesSince").default(0).notNull(),
      // how many new samples triggered this
      totalSamples: int("totalSamples").default(0).notNull(),
      trainAccuracy: float("trainAccuracy"),
      testAccuracy: float("testAccuracy"),
      unseenAccuracy: float("unseenAccuracy"),
      previousTestAccuracy: float("previousTestAccuracy"),
      modelVersion: varchar("modelVersion", { length: 50 }),
      errorMessage: text("errorMessage"),
      startedAt: timestamp("startedAt"),
      completedAt: timestamp("completedAt"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    feedbacks = mysqlTable("feedbacks", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      userName: varchar("userName", { length: 200 }),
      userEmail: varchar("userEmail", { length: 320 }),
      type: mysqlEnum("type", ["bug", "suggestion", "question", "other"]).default("other").notNull(),
      message: text("message").notNull(),
      isRead: boolean("isRead").default(false).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
  }
});

// server/_core/env.ts
var ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    ENV = {
      appId: process.env.VITE_APP_ID ?? "",
      cookieSecret: process.env.JWT_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
    };
  }
});

// server/db.ts
import {
  eq,
  and,
  or,
  inArray,
  sql,
  desc,
  asc,
  count,
  avg,
  sum
} from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
async function ensurePracticalLabsSeeded(db) {
  const existing = await db.select({ slug: practicalLabs.slug }).from(practicalLabs);
  if (existing.length >= DEFAULT_PRACTICAL_LABS.length) return;
  const existingSlugs = new Set(existing.map((l) => l.slug));
  const missing = DEFAULT_PRACTICAL_LABS.filter(
    (l) => !existingSlugs.has(l.slug)
  );
  if (missing.length === 0) return;
  await db.insert(practicalLabs).values(
    missing.map((lab) => ({
      slug: lab.slug,
      title: lab.title,
      description: lab.description,
      difficulty: lab.difficulty,
      color: lab.color,
      instructions: lab.instructions,
      isActive: true,
      sortOrder: lab.sortOrder
    }))
  );
}
async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = { openId: user.openId };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = /* @__PURE__ */ new Date();
    if (Object.keys(updateSet).length === 0)
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserByEmail(email) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories);
}
async function getCategoryById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result[0];
}
async function getAllPracticalLabs() {
  const db = await getDb();
  if (!db) return [];
  try {
    await ensurePracticalLabsSeeded(db);
    return await db.select({
      id: practicalLabs.id,
      slug: practicalLabs.slug,
      title: practicalLabs.title,
      description: practicalLabs.description,
      difficulty: practicalLabs.difficulty,
      color: practicalLabs.color,
      sortOrder: practicalLabs.sortOrder
    }).from(practicalLabs).where(eq(practicalLabs.isActive, true)).orderBy(asc(practicalLabs.sortOrder), asc(practicalLabs.id));
  } catch (error) {
    console.warn("[Database] Falling back to default practical labs:", error);
    return DEFAULT_PRACTICAL_LABS.map((lab, index) => ({
      id: index + 1,
      slug: lab.slug,
      title: lab.title,
      description: lab.description,
      difficulty: lab.difficulty,
      color: lab.color,
      sortOrder: lab.sortOrder
    }));
  }
}
async function getPracticalLabBySlug(slug) {
  const db = await getDb();
  if (!db) {
    const fallback2 = DEFAULT_PRACTICAL_LABS.find((l) => l.slug === slug);
    if (!fallback2) return void 0;
    return {
      id: DEFAULT_PRACTICAL_LABS.findIndex((l) => l.slug === slug) + 1,
      slug: fallback2.slug,
      title: fallback2.title,
      description: fallback2.description,
      difficulty: fallback2.difficulty,
      color: fallback2.color,
      instructions: fallback2.instructions,
      isActive: true,
      sortOrder: fallback2.sortOrder,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
  }
  try {
    await ensurePracticalLabsSeeded(db);
    const result = await db.select().from(practicalLabs).where(
      and(eq(practicalLabs.slug, slug), eq(practicalLabs.isActive, true))
    ).limit(1);
    if (result[0]) return result[0];
  } catch (error) {
    console.warn("[Database] Could not fetch practical lab by slug:", error);
  }
  const fallback = DEFAULT_PRACTICAL_LABS.find((l) => l.slug === slug);
  if (!fallback) return void 0;
  return {
    id: DEFAULT_PRACTICAL_LABS.findIndex((l) => l.slug === slug) + 1,
    slug: fallback.slug,
    title: fallback.title,
    description: fallback.description,
    difficulty: fallback.difficulty,
    color: fallback.color,
    instructions: fallback.instructions,
    isActive: true,
    sortOrder: fallback.sortOrder,
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  };
}
async function getQuestionsByCategory(categoryId, level, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questions).where(
    and(
      eq(questions.categoryId, categoryId),
      eq(questions.level, level),
      sql`LOWER(TRIM(${questions.question})) <> 'nan'`,
      sql`TRIM(${questions.question}) <> ''`,
      sql`LOWER(TRIM(${questions.question})) NOT REGEXP '^question [0-9]+ for '`,
      sql`TRIM(${questions.question}) NOT REGEXP '^(SQL Injection|Network Security|Digital Forensics) Level [0-9]+ Question [0-9]+$'`,
      sql`TRIM(${questions.optionA}) <> ''`,
      sql`TRIM(${questions.optionB}) <> ''`,
      sql`TRIM(${questions.optionC}) <> ''`,
      sql`TRIM(${questions.optionD}) <> ''`,
      sql`LOWER(TRIM(${questions.optionA})) <> 'option a'`,
      sql`LOWER(TRIM(${questions.optionB})) <> 'option b'`,
      sql`LOWER(TRIM(${questions.optionC})) <> 'option c'`,
      sql`LOWER(TRIM(${questions.optionD})) <> 'option d'`
    )
  ).orderBy(sql`RAND()`).limit(limit);
}
async function getPlacementQuestions(categoryId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questions).where(
    and(
      eq(questions.categoryId, categoryId),
      sql`${questions.level} >= 2`,
      sql`LOWER(TRIM(${questions.question})) <> 'nan'`,
      sql`TRIM(${questions.question}) <> ''`,
      sql`LOWER(TRIM(${questions.question})) NOT REGEXP '^question [0-9]+ for '`,
      sql`TRIM(${questions.question}) NOT REGEXP '^(SQL Injection|Network Security|Digital Forensics) Level [0-9]+ Question [0-9]+$'`,
      sql`TRIM(${questions.optionA}) <> ''`,
      sql`TRIM(${questions.optionB}) <> ''`,
      sql`TRIM(${questions.optionC}) <> ''`,
      sql`TRIM(${questions.optionD}) <> ''`,
      sql`LOWER(TRIM(${questions.optionA})) <> 'option a'`,
      sql`LOWER(TRIM(${questions.optionB})) <> 'option b'`,
      sql`LOWER(TRIM(${questions.optionC})) <> 'option c'`,
      sql`LOWER(TRIM(${questions.optionD})) <> 'option d'`
    )
  ).orderBy(sql`RAND()`).limit(5);
}
async function getQuestionByAnyId(identifier) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(questions).where(
    or(eq(questions.id, identifier), eq(questions.externalId, identifier))
  ).limit(1);
  return result[0];
}
async function getAllQuestions(page = 1, pageSize = 50, categoryId) {
  const db = await getDb();
  if (!db) return { questions: [], total: 0 };
  const offset = (page - 1) * pageSize;
  const whereClause = typeof categoryId === "number" ? eq(questions.categoryId, categoryId) : void 0;
  const [qs, countResult] = await Promise.all([
    db.select().from(questions).where(whereClause).orderBy(asc(questions.id)).limit(pageSize).offset(offset),
    db.select({ count: count() }).from(questions).where(whereClause)
  ]);
  return { questions: qs, total: countResult[0]?.count ?? 0 };
}
async function createQuestion(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(questions).values(data);
  return result;
}
async function updateQuestion(id, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(questions).set(data).where(eq(questions.id, id));
}
async function deleteQuestion(id) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(questions).where(eq(questions.id, id));
}
async function savePlacementResult(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(placementResults).values(data);
}
async function getUserPlacementResults(userId) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(placementResults).where(eq(placementResults.userId, userId)).orderBy(desc(placementResults.createdAt));
}
async function createChallengeAttempt(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(challengeAttempts).values(data);
  return Number(result[0].insertId);
}
async function getUserChallengeAttempts(userId, categoryId) {
  const db = await getDb();
  if (!db) return [];
  const condition = categoryId ? and(
    eq(challengeAttempts.userId, userId),
    eq(challengeAttempts.categoryId, categoryId)
  ) : eq(challengeAttempts.userId, userId);
  return db.select().from(challengeAttempts).where(condition).orderBy(desc(challengeAttempts.createdAt));
}
async function saveQuestionResponses(responses) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (responses.length === 0) return;
  await db.insert(questionResponses).values(responses);
}
async function savePrediction(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(predictions).values(data);
}
async function getRecentPredictionsForAdmin(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: predictions.id,
    attemptId: predictions.attemptId,
    userId: predictions.userId,
    userName: users.name,
    userEmail: users.email,
    categoryId: predictions.categoryId,
    categoryName: categories.name,
    currentLevel: predictions.currentLevel,
    predictedAction: predictions.predictedAction,
    confidence: predictions.confidence,
    createdAt: predictions.createdAt
  }).from(predictions).leftJoin(users, eq(predictions.userId, users.id)).leftJoin(categories, eq(predictions.categoryId, categories.id)).orderBy(desc(predictions.createdAt)).limit(limit);
}
async function saveLevelProgression(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(levelProgression).values(data);
}
async function updateUserStats(userId, pointsToAdd) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({
    totalPoints: sql`${users.totalPoints} + ${pointsToAdd}`,
    completedChallenges: sql`${users.completedChallenges} + 1`
  }).where(eq(users.id, userId));
}
async function updateUserLevel(userId, newLevel) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ currentLevel: newLevel }).where(eq(users.id, userId));
}
async function updateUserProfile(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData = {};
  if (data.name !== void 0) updateData.name = data.name;
  if (data.bio !== void 0) updateData.bio = data.bio;
  if (data.profileImage !== void 0)
    updateData.profileImage = data.profileImage;
  if (Object.keys(updateData).length === 0) return;
  await db.update(users).set(updateData).where(eq(users.id, userId));
}
async function updateUserPassword(userId, newPasswordHash) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ passwordHash: newPasswordHash }).where(eq(users.id, userId));
}
async function getUserById(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}
async function getLeaderboard(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: users.id,
    name: users.name,
    totalPoints: users.totalPoints,
    currentLevel: users.currentLevel,
    completedChallenges: users.completedChallenges,
    rank: users.rank
  }).from(users).where(eq(users.role, "user")).orderBy(desc(users.totalPoints)).limit(limit);
}
async function getUserDashboardStats(userId) {
  const db = await getDb();
  if (!db) {
    return {
      user: {
        id: userId,
        name: "Student",
        totalPoints: 0,
        currentLevel: 1,
        completedChallenges: 0,
        rank: 0,
        skillLevel: "Beginner"
      },
      stats: {
        totalAttempts: 0,
        passedAttempts: 0,
        avgAccuracy: 0,
        successRate: 0
      },
      categoryStats: [],
      recentAttempts: [],
      recentPredictions: []
    };
  }
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;
  const attempts = await db.select().from(challengeAttempts).where(eq(challengeAttempts.userId, userId)).orderBy(desc(challengeAttempts.createdAt));
  const totalAttempts = attempts.length;
  const passedAttempts = attempts.filter((a) => a.passed).length;
  const avgAccuracy = totalAttempts > 0 ? attempts.reduce((sum2, a) => sum2 + a.accuracy, 0) / totalAttempts : 0;
  const categoryStats = await db.select({
    categoryId: challengeAttempts.categoryId,
    totalAttempts: count(),
    avgAccuracy: avg(challengeAttempts.accuracy),
    totalPoints: sum(challengeAttempts.pointsEarned)
  }).from(challengeAttempts).where(eq(challengeAttempts.userId, userId)).groupBy(challengeAttempts.categoryId);
  const recentPredictions = await db.select().from(predictions).where(eq(predictions.userId, userId)).orderBy(desc(predictions.createdAt)).limit(5);
  return {
    user: {
      id: user.id,
      name: user.name,
      totalPoints: user.totalPoints,
      currentLevel: user.currentLevel,
      completedChallenges: user.completedChallenges,
      rank: user.rank,
      skillLevel: user.skillLevel
    },
    stats: {
      totalAttempts,
      passedAttempts,
      avgAccuracy,
      successRate: totalAttempts > 0 ? passedAttempts / totalAttempts * 100 : 0
    },
    categoryStats,
    recentAttempts: attempts.slice(0, 10),
    recentPredictions
  };
}
async function getAdminStats() {
  const db = await getDb();
  if (!db) {
    return {
      totalUsers: 0,
      totalQuestions: 0,
      totalAttempts: 0,
      categories: [],
      recentAttempts: [],
      allUsers: []
    };
  }
  const [userCount] = await db.select({ count: count() }).from(users);
  const [questionCount] = await db.select({ count: count() }).from(questions);
  const [attemptCount] = await db.select({ count: count() }).from(challengeAttempts);
  const cats = await db.select().from(categories);
  const recentAttempts = await db.select({
    id: challengeAttempts.id,
    userId: challengeAttempts.userId,
    categoryId: challengeAttempts.categoryId,
    level: challengeAttempts.level,
    accuracy: challengeAttempts.accuracy,
    passed: challengeAttempts.passed,
    completedAt: challengeAttempts.completedAt
  }).from(challengeAttempts).orderBy(desc(challengeAttempts.completedAt)).limit(20);
  const allUsers = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role,
    isBlocked: users.isBlocked,
    totalPoints: users.totalPoints,
    currentLevel: users.currentLevel,
    completedChallenges: users.completedChallenges,
    createdAt: users.createdAt
  }).from(users).orderBy(desc(users.createdAt));
  const attemptsByUser = await db.select({
    userId: challengeAttempts.userId,
    attemptsCount: count()
  }).from(challengeAttempts).groupBy(challengeAttempts.userId);
  const attemptsMap = new Map(
    attemptsByUser.map((item) => [item.userId, Number(item.attemptsCount ?? 0)])
  );
  const usersWithAttempts = allUsers.map((user) => ({
    ...user,
    attemptsCount: attemptsMap.get(user.id) ?? 0
  }));
  return {
    totalUsers: userCount?.count ?? 0,
    totalQuestions: questionCount?.count ?? 0,
    totalAttempts: attemptCount?.count ?? 0,
    categories: cats,
    recentAttempts,
    allUsers: usersWithAttempts
  };
}
async function getPublicStats() {
  const db = await getDb();
  if (!db)
    return {
      totalQuestions: 1440,
      totalCategories: 3,
      totalUsers: 0,
      totalAttempts: 0
    };
  const [questionCount] = await db.select({ count: count() }).from(questions);
  const [categoryCount] = await db.select({ count: count() }).from(categories);
  const [userCount] = await db.select({ count: count() }).from(users);
  const [attemptCount] = await db.select({ count: count() }).from(challengeAttempts);
  return {
    totalQuestions: questionCount?.count ?? 1440,
    totalCategories: categoryCount?.count ?? 3,
    totalUsers: userCount?.count ?? 0,
    totalAttempts: attemptCount?.count ?? 0
  };
}
async function saveContactMessage(data) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(contactMessages).values(data);
  return Number(result[0].insertId);
}
async function getContactMessages(page = 1, pageSize = 20) {
  const db = await getDb();
  if (!db) return { messages: [], total: 0 };
  const offset = (page - 1) * pageSize;
  const [messages, countResult] = await Promise.all([
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(pageSize).offset(offset),
    db.select({ count: count() }).from(contactMessages)
  ]);
  return {
    messages,
    total: countResult[0]?.count ?? 0
  };
}
var _db, DEFAULT_PRACTICAL_LABS;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    init_env();
    _db = null;
    DEFAULT_PRACTICAL_LABS = [
      {
        slug: "sql-injection",
        title: "SQL Injection Lab",
        description: "Practice detecting and exploiting SQL injection vulnerabilities in a safe environment.",
        difficulty: "Medium",
        color: "#FFC107",
        instructions: [
          "Read the scenario description carefully.",
          "Identify potential injection points in the provided input fields.",
          "Craft SQL payloads to extract data or bypass authentication.",
          "Document your findings in the answer field."
        ],
        sortOrder: 1
      },
      {
        slug: "network-scanning",
        title: "Network Scanning Lab",
        description: "Learn network reconnaissance techniques using simulated environments.",
        difficulty: "Easy",
        color: "#4ECDC4",
        instructions: [
          "Review the network topology provided.",
          "Use the simulated scanner to identify open ports.",
          "Analyze the services running on discovered hosts.",
          "Report your findings with risk assessments."
        ],
        sortOrder: 2
      },
      {
        slug: "forensics",
        title: "Digital Forensics Lab",
        description: "Analyze digital artifacts and recover evidence from simulated incidents.",
        difficulty: "Hard",
        color: "#FF6B6B",
        instructions: [
          "Examine the provided disk image metadata.",
          "Look for deleted files and recover them.",
          "Identify timestamps and user activity.",
          "Write a forensic report with your conclusions."
        ],
        sortOrder: 3
      }
    ];
  }
});

// shared/_core/errors.ts
var HttpError, ForbiddenError;
var init_errors = __esm({
  "shared/_core/errors.ts"() {
    "use strict";
    HttpError = class extends Error {
      constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = "HttpError";
      }
    };
    ForbiddenError = (msg) => new HttpError(403, msg);
  }
});

// server/_core/notification.ts
var notification_exports = {};
__export(notification_exports, {
  notifyOwner: () => notifyOwner
});
import { TRPCError } from "@trpc/server";
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}
var TITLE_MAX_LENGTH, CONTENT_MAX_LENGTH, trimValue, isNonEmptyString, buildEndpointUrl, validatePayload;
var init_notification = __esm({
  "server/_core/notification.ts"() {
    "use strict";
    init_env();
    TITLE_MAX_LENGTH = 1200;
    CONTENT_MAX_LENGTH = 2e4;
    trimValue = (value) => value.trim();
    isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
    buildEndpointUrl = (baseUrl) => {
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      return new URL(
        "webdevtoken.v1.WebDevService/SendNotification",
        normalizedBase
      ).toString();
    };
    validatePayload = (input) => {
      if (!isNonEmptyString(input.title)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Notification title is required."
        });
      }
      if (!isNonEmptyString(input.content)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Notification content is required."
        });
      }
      const title = trimValue(input.title);
      const content = trimValue(input.content);
      if (title.length > TITLE_MAX_LENGTH) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
        });
      }
      if (content.length > CONTENT_MAX_LENGTH) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
        });
      }
      return { title, content };
    };
  }
});

// server/_core/sdk.ts
var sdk_exports = {};
__export(sdk_exports, {
  sdk: () => sdk
});
import axios from "axios";
import { parse as parseCookieHeader2 } from "cookie";
import { SignJWT as SignJWT2, jwtVerify as jwtVerify2 } from "jose";
var isNonEmptyString2, EXCHANGE_TOKEN_PATH, GET_USER_INFO_PATH, GET_USER_INFO_WITH_JWT_PATH, OAuthService, createOAuthHttpClient, SDKServer, sdk;
var init_sdk = __esm({
  "server/_core/sdk.ts"() {
    "use strict";
    init_const();
    init_errors();
    init_db();
    init_env();
    isNonEmptyString2 = (value) => typeof value === "string" && value.length > 0;
    EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
    GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
    GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
    OAuthService = class {
      constructor(client) {
        this.client = client;
        console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
        if (!ENV.oAuthServerUrl) {
          console.error(
            "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
          );
        }
      }
      decodeState(state) {
        const redirectUri = atob(state);
        return redirectUri;
      }
      async getTokenByCode(code, state) {
        const payload = {
          clientId: ENV.appId,
          grantType: "authorization_code",
          code,
          redirectUri: this.decodeState(state)
        };
        const { data } = await this.client.post(
          EXCHANGE_TOKEN_PATH,
          payload
        );
        return data;
      }
      async getUserInfoByToken(token) {
        const { data } = await this.client.post(
          GET_USER_INFO_PATH,
          {
            accessToken: token.accessToken
          }
        );
        return data;
      }
    };
    createOAuthHttpClient = () => axios.create({
      baseURL: ENV.oAuthServerUrl,
      timeout: AXIOS_TIMEOUT_MS
    });
    SDKServer = class {
      client;
      oauthService;
      constructor(client = createOAuthHttpClient()) {
        this.client = client;
        this.oauthService = new OAuthService(this.client);
      }
      deriveLoginMethod(platforms, fallback) {
        if (fallback && fallback.length > 0) return fallback;
        if (!Array.isArray(platforms) || platforms.length === 0) return null;
        const set = new Set(
          platforms.filter((p) => typeof p === "string")
        );
        if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
        if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
        if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
        if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
          return "microsoft";
        if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
        const first = Array.from(set)[0];
        return first ? first.toLowerCase() : null;
      }
      /**
       * Exchange OAuth authorization code for access token
       * @example
       * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
       */
      async exchangeCodeForToken(code, state) {
        return this.oauthService.getTokenByCode(code, state);
      }
      /**
       * Get user information using access token
       * @example
       * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
       */
      async getUserInfo(accessToken) {
        const data = await this.oauthService.getUserInfoByToken({
          accessToken
        });
        const loginMethod = this.deriveLoginMethod(
          data?.platforms,
          data?.platform ?? data.platform ?? null
        );
        return {
          ...data,
          platform: loginMethod,
          loginMethod
        };
      }
      parseCookies(cookieHeader) {
        if (!cookieHeader) {
          return /* @__PURE__ */ new Map();
        }
        const parsed = parseCookieHeader2(cookieHeader);
        return new Map(Object.entries(parsed));
      }
      getSessionSecret() {
        const secret = ENV.cookieSecret;
        return new TextEncoder().encode(secret);
      }
      /**
       * Create a session token for a user openId
       * @example
       * const sessionToken = await sdk.createSessionToken(userInfo.openId);
       */
      async createSessionToken(openId, options = {}) {
        return this.signSession(
          {
            openId,
            appId: ENV.appId,
            name: options.name || ""
          },
          options
        );
      }
      async signSession(payload, options = {}) {
        const issuedAt = Date.now();
        const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
        const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
        const secretKey = this.getSessionSecret();
        return new SignJWT2({
          openId: payload.openId,
          appId: payload.appId,
          name: payload.name
        }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
      }
      async verifySession(cookieValue) {
        if (!cookieValue) {
          console.warn("[Auth] Missing session cookie");
          return null;
        }
        try {
          const secretKey = this.getSessionSecret();
          const { payload } = await jwtVerify2(cookieValue, secretKey, {
            algorithms: ["HS256"]
          });
          const { openId, appId, name } = payload;
          if (!isNonEmptyString2(openId) || !isNonEmptyString2(appId) || !isNonEmptyString2(name)) {
            console.warn("[Auth] Session payload missing required fields");
            return null;
          }
          return {
            openId,
            appId,
            name
          };
        } catch (error) {
          console.warn("[Auth] Session verification failed", String(error));
          return null;
        }
      }
      async getUserInfoWithJwt(jwtToken) {
        const payload = {
          jwtToken,
          projectId: ENV.appId
        };
        const { data } = await this.client.post(
          GET_USER_INFO_WITH_JWT_PATH,
          payload
        );
        const loginMethod = this.deriveLoginMethod(
          data?.platforms,
          data?.platform ?? data.platform ?? null
        );
        return {
          ...data,
          platform: loginMethod,
          loginMethod
        };
      }
      async authenticateRequest(req) {
        const cookies = this.parseCookies(req.headers.cookie);
        const sessionCookie = cookies.get(COOKIE_NAME);
        const session = await this.verifySession(sessionCookie);
        if (!session) {
          throw ForbiddenError("Invalid session cookie");
        }
        const sessionUserId = session.openId;
        const signedInAt = /* @__PURE__ */ new Date();
        let user = await getUserByOpenId(sessionUserId);
        if (!user) {
          try {
            const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
            await upsertUser({
              openId: userInfo.openId,
              name: userInfo.name || null,
              email: userInfo.email ?? null,
              loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
              lastSignedIn: signedInAt
            });
            user = await getUserByOpenId(userInfo.openId);
          } catch (error) {
            console.error("[Auth] Failed to sync user from OAuth:", error);
            throw ForbiddenError("Failed to sync user info");
          }
        }
        if (!user) {
          throw ForbiddenError("User not found");
        }
        await upsertUser({
          openId: user.openId,
          lastSignedIn: signedInAt
        });
        return user;
      }
    };
    sdk = new SDKServer();
  }
});

// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// server/local-auth.ts
init_const();
init_db();
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  const secure = isSecureRequest(req);
  return {
    httpOnly: true,
    path: "/",
    // Browsers reject SameSite=None unless Secure=true. Use Lax on HTTP dev.
    sameSite: secure ? "none" : "lax",
    secure
  };
}

// server/local-auth.ts
init_env();
init_errors();
import { parse as parseCookieHeader } from "cookie";
import { randomUUID } from "crypto";

// server/email.ts
import nodemailer from "nodemailer";
var _transporter = null;
function getMailConfig() {
  const host = process.env.EMAIL_HOST || process.env.SMTP_HOST;
  const portRaw = process.env.EMAIL_PORT || process.env.SMTP_PORT || "587";
  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM || process.env.SMTP_FROM || "Adaptive Cyber Lab <no-reply@cyberlab.com>";
  const port = Number.parseInt(portRaw, 10);
  const normalizedPort = Number.isFinite(port) ? port : 587;
  return {
    host,
    port: normalizedPort,
    user,
    pass,
    from,
    hasSmtpConfig: Boolean(host && user && pass)
  };
}
async function createEtherealTransporter() {
  const testAccount = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
  console.log(
    "[Email] Using Ethereal test account:",
    testAccount.user,
    "| Preview at: https://ethereal.email"
  );
  return transporter;
}
async function getTransporter() {
  if (_transporter) return _transporter;
  const { host, port, user, pass, hasSmtpConfig } = getMailConfig();
  if (hasSmtpConfig && host && user && pass) {
    _transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: { rejectUnauthorized: false }
    });
    console.log("[Email] Using configured SMTP:", host);
  } else {
    _transporter = await createEtherealTransporter();
  }
  return _transporter;
}
async function sendVerificationEmail(toEmail, toName, token, baseUrl) {
  let transporter = await getTransporter();
  const { from, hasSmtpConfig } = getMailConfig();
  const verifyUrl = `${baseUrl}/verify-email?token=${token}`;
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify Your Email</title>
</head>
<body style="margin:0;padding:0;background:#0B1F3A;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0B1F3A;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#0F2A4A;border-radius:16px;border:1px solid rgba(0,245,255,0.2);overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0B1F3A,#1a1a4e);padding:32px;text-align:center;border-bottom:1px solid rgba(0,245,255,0.15);">
              <div style="display:inline-flex;align-items:center;gap:12px;">
                <div style="width:48px;height:48px;background:rgba(0,245,255,0.1);border:2px solid rgba(0,245,255,0.4);border-radius:12px;display:flex;align-items:center;justify-content:center;">
                  <span style="font-size:24px;">\u{1F6E1}\uFE0F</span>
                </div>
              </div>
              <h1 style="color:#00F5FF;font-size:22px;font-weight:700;margin:16px 0 4px;letter-spacing:1px;">ADAPTIVE CYBER LAB</h1>
              <p style="color:rgba(201,212,226,0.7);font-size:13px;margin:0;">Email Verification</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 48px;">
              <h2 style="color:#ffffff;font-size:20px;font-weight:600;margin:0 0 16px;">Hello, ${toName}! \u{1F44B}</h2>
              <p style="color:#C9D4E2;font-size:15px;line-height:1.7;margin:0 0 24px;">
                Welcome to <strong style="color:#00F5FF;">Adaptive Cyber Lab</strong>! You're almost ready to start your cybersecurity journey.
                Please verify your email address to activate your account.
              </p>
              <!-- Verify Button -->
              <div style="text-align:center;margin:32px 0;">
                <a href="${verifyUrl}"
                   style="display:inline-block;background:linear-gradient(135deg,#00F5FF,#00C4CC);color:#0B1F3A;font-weight:700;font-size:16px;padding:14px 40px;border-radius:50px;text-decoration:none;letter-spacing:0.5px;">
                  \u2705 Verify My Email
                </a>
              </div>
              <p style="color:rgba(201,212,226,0.6);font-size:13px;line-height:1.6;margin:0 0 16px;">
                Or copy and paste this link into your browser:
              </p>
              <div style="background:rgba(0,0,0,0.3);border:1px solid rgba(0,245,255,0.15);border-radius:8px;padding:12px 16px;word-break:break-all;">
                <a href="${verifyUrl}" style="color:#00F5FF;font-size:13px;text-decoration:none;">${verifyUrl}</a>
              </div>
              <!-- Expiry notice -->
              <div style="margin-top:24px;padding:16px;background:rgba(255,193,7,0.05);border:1px solid rgba(255,193,7,0.2);border-radius:8px;">
                <p style="color:#FFC107;font-size:13px;margin:0;">
                  \u23F0 This verification link will expire in <strong>24 hours</strong>.
                </p>
              </div>
              <p style="color:rgba(201,212,226,0.5);font-size:12px;margin:24px 0 0;">
                If you did not create an account, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:rgba(0,0,0,0.2);padding:20px 48px;border-top:1px solid rgba(0,245,255,0.1);text-align:center;">
              <p style="color:rgba(201,212,226,0.4);font-size:12px;margin:0;">
                \xA9 2026 Adaptive Cyber Lab. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
  let info;
  let delivered = hasSmtpConfig;
  try {
    info = await transporter.sendMail({
      from,
      to: toEmail,
      subject: "\u{1F6E1}\uFE0F Verify Your Email \u2014 Adaptive Cyber Lab",
      html,
      text: `Hello ${toName},

Please verify your email by visiting:
${verifyUrl}

This link expires in 24 hours.

Adaptive Cyber Lab`
    });
  } catch (error) {
    if (!hasSmtpConfig) throw error;
    console.warn(
      "[Email] Configured SMTP failed, falling back to Ethereal preview:",
      String(error)
    );
    transporter = await createEtherealTransporter();
    delivered = false;
    info = await transporter.sendMail({
      from,
      to: toEmail,
      subject: "\u{1F6E1}\uFE0F Verify Your Email \u2014 Adaptive Cyber Lab",
      html,
      text: `Hello ${toName},

Please verify your email by visiting:
${verifyUrl}

This link expires in 24 hours.

Adaptive Cyber Lab`
    });
  }
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log("[Email] Verification email preview:", previewUrl);
  } else {
    console.log(
      "[Email] Verification email sent to:",
      toEmail,
      "| Message ID:",
      info.messageId
    );
  }
  return {
    delivered,
    previewUrl: previewUrl || null
  };
}
async function sendPasswordResetEmail(toEmail, toName, token, baseUrl) {
  const transporter = await getTransporter();
  const { from } = getMailConfig();
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your Password</title>
</head>
<body style="margin:0;padding:0;background:#0B1F3A;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0B1F3A;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#0F2A4A;border-radius:16px;border:1px solid rgba(255,107,107,0.2);overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0B1F3A,#1a1a4e);padding:32px;text-align:center;border-bottom:1px solid rgba(255,107,107,0.15);">
              <h1 style="color:#FF6B6B;font-size:22px;font-weight:700;margin:16px 0 4px;letter-spacing:1px;">\u{1F510} PASSWORD RESET</h1>
              <p style="color:rgba(201,212,226,0.7);font-size:13px;margin:0;">Adaptive Cyber Lab</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 48px;">
              <h2 style="color:#ffffff;font-size:20px;font-weight:600;margin:0 0 16px;">Hello, ${toName}!</h2>
              <p style="color:#C9D4E2;font-size:15px;line-height:1.7;margin:0 0 24px;">
                We received a request to reset your password. Click the button below to set a new password.
              </p>
              <div style="text-align:center;margin:32px 0;">
                <a href="${resetUrl}"
                   style="display:inline-block;background:linear-gradient(135deg,#FF6B6B,#FF4444);color:#ffffff;font-weight:700;font-size:16px;padding:14px 40px;border-radius:50px;text-decoration:none;letter-spacing:0.5px;">
                  \u{1F511} Reset My Password
                </a>
              </div>
              <div style="margin-top:24px;padding:16px;background:rgba(255,107,107,0.05);border:1px solid rgba(255,107,107,0.2);border-radius:8px;">
                <p style="color:#FF6B6B;font-size:13px;margin:0;">
                  \u23F0 This link will expire in <strong>1 hour</strong>. If you did not request a password reset, please ignore this email.
                </p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:rgba(0,0,0,0.2);padding:20px 48px;border-top:1px solid rgba(255,107,107,0.1);text-align:center;">
              <p style="color:rgba(201,212,226,0.4);font-size:12px;margin:0;">
                \xA9 2026 Adaptive Cyber Lab. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
  const info = await transporter.sendMail({
    from,
    to: toEmail,
    subject: "\u{1F510} Reset Your Password \u2014 Adaptive Cyber Lab",
    html,
    text: `Hello ${toName},

Reset your password by visiting:
${resetUrl}

This link expires in 1 hour.

Adaptive Cyber Lab`
  });
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log("[Email] Password reset email preview:", previewUrl);
  } else {
    console.log("[Email] Password reset email sent to:", toEmail);
  }
}
async function sendContactMessageEmail(data) {
  const transporter = await getTransporter();
  const { from, user } = getMailConfig();
  const to = process.env.CONTACT_EMAIL || user || "support@adaptivecyberlab.com";
  const info = await transporter.sendMail({
    from,
    to,
    replyTo: data.email,
    subject: `\u{1F4E9} Contact Form: ${data.subject}`,
    text: `New contact message

Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

Message:
${data.message}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
        <h2>New Contact Form Message</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Subject:</strong> ${data.subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${data.message}</p>
      </div>
    `.trim()
  });
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log("[Email] Contact message preview:", previewUrl);
  } else {
    console.log("[Email] Contact message sent | Message ID:", info.messageId);
  }
}

// server/local-auth.ts
var SALT_ROUNDS = 10;
var VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1e3;
function isStrongPassword(password) {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
  return true;
}
function getSessionSecret() {
  const secret = ENV.cookieSecret || "cyberlab-default-jwt-secret-2026";
  return new TextEncoder().encode(secret);
}
async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}
async function createSessionToken(openId, name) {
  const secretKey = getSessionSecret();
  const issuedAt = Date.now();
  const expirationSeconds = Math.floor((issuedAt + ONE_YEAR_MS) / 1e3);
  return new SignJWT({
    openId,
    appId: ENV.appId || "cyberlab-local",
    name
  }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
}
async function verifySession(cookieValue) {
  if (!cookieValue) return null;
  try {
    const secretKey = getSessionSecret();
    const { payload } = await jwtVerify(cookieValue, secretKey, {
      algorithms: ["HS256"]
    });
    const { openId, appId, name } = payload;
    if (typeof openId !== "string" || !openId) return null;
    return {
      openId,
      appId: appId || "cyberlab-local",
      name: name || ""
    };
  } catch (error) {
    console.warn("[Auth] Session verification failed", String(error));
    return null;
  }
}
async function authenticateRequest(req) {
  const cookieHeader = req.headers.cookie;
  const cookies = cookieHeader ? new Map(Object.entries(parseCookieHeader(cookieHeader))) : /* @__PURE__ */ new Map();
  const sessionCookie = cookies.get(COOKIE_NAME);
  const session = await verifySession(sessionCookie);
  if (!session) {
    throw ForbiddenError("Invalid session cookie");
  }
  const user = await getUserByOpenId(session.openId);
  if (!user) {
    throw ForbiddenError("User not found");
  }
  await upsertUser({
    openId: user.openId,
    lastSignedIn: /* @__PURE__ */ new Date()
  });
  return user;
}
function registerLocalAuthRoutes(app) {
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: "Name, email, and password are required" });
        return;
      }
      if (!isStrongPassword(password)) {
        res.status(400).json({
          error: "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character (!@#$%^&*)"
        });
        return;
      }
      const existingUser = await getUserByEmail(email);
      if (existingUser) {
        res.status(409).json({ error: "Email already registered" });
        return;
      }
      const passwordHash = await hashPassword(password);
      const openId = `local_${randomUUID()}`;
      const stats = await getPublicStats();
      const isFirstUser = stats.totalUsers === 0;
      await upsertUser({
        openId,
        name,
        email,
        loginMethod: "local",
        role: isFirstUser ? "admin" : "user",
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const verificationToken = randomUUID().replace(/-/g, "");
      const verificationTokenExpiry = new Date(
        Date.now() + VERIFICATION_TOKEN_EXPIRY_MS
      );
      const dbInstance = await getDb();
      if (dbInstance) {
        const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const { eq: eq3 } = await import("drizzle-orm");
        await dbInstance.update(users2).set({ passwordHash, verificationToken, verificationTokenExpiry }).where(eq3(users2.openId, openId));
      }
      const origin = req.headers.origin || `${req.protocol}://${req.headers.host}`;
      const verificationUrl = `${origin}/verify-email?token=${verificationToken}`;
      try {
        await sendVerificationEmail(email, name, verificationToken, origin);
        console.log("[Auth] Verification email sent to:", email);
      } catch (emailErr) {
        console.error("[Auth] Failed to send verification email:", emailErr);
      }
      res.json({
        success: true,
        requiresVerification: true,
        isAdmin: isFirstUser
      });
    } catch (error) {
      console.error("[Auth] Register failed:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });
  app.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.query;
      if (!token) {
        res.status(400).json({ error: "Verification token is required" });
        return;
      }
      const dbInstance = await getDb();
      if (!dbInstance) {
        res.status(500).json({ error: "Database unavailable" });
        return;
      }
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const result = await dbInstance.select().from(users2).where(eq3(users2.verificationToken, token)).limit(1);
      const user = result[0];
      if (!user) {
        res.status(400).json({ error: "Invalid or expired verification link" });
        return;
      }
      if (user.verificationTokenExpiry && user.verificationTokenExpiry < /* @__PURE__ */ new Date()) {
        res.status(400).json({
          error: "Verification link has expired. Please request a new one.",
          expired: true,
          email: user.email
        });
        return;
      }
      await dbInstance.update(users2).set({
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null
      }).where(eq3(users2.id, user.id));
      const sessionToken = await createSessionToken(
        user.openId,
        user.name || ""
      );
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS
      });
      res.json({
        success: true,
        message: "Email verified! You are now logged in."
      });
    } catch (error) {
      console.error("[Auth] Email verification failed:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });
  app.post(
    "/api/auth/resend-verification",
    async (req, res) => {
      try {
        const { email } = req.body;
        if (!email) {
          res.status(400).json({ error: "Email is required" });
          return;
        }
        const user = await getUserByEmail(email);
        if (!user) {
          res.json({
            success: true,
            message: "If that email is registered, a new verification link has been sent."
          });
          return;
        }
        if (user.emailVerified) {
          res.json({
            success: true,
            message: "Your email is already verified. Please log in."
          });
          return;
        }
        const verificationToken = randomUUID().replace(/-/g, "");
        const verificationTokenExpiry = new Date(
          Date.now() + VERIFICATION_TOKEN_EXPIRY_MS
        );
        const dbInstance = await getDb();
        if (dbInstance) {
          const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq3 } = await import("drizzle-orm");
          await dbInstance.update(users2).set({ verificationToken, verificationTokenExpiry }).where(eq3(users2.id, user.id));
        }
        const origin = req.headers.origin || `${req.protocol}://${req.headers.host}`;
        const verificationUrl = `${origin}/verify-email?token=${verificationToken}`;
        await sendVerificationEmail(
          email,
          user.name || "User",
          verificationToken,
          origin
        );
        res.json({
          success: true,
          message: "Verification email resent. Please check your inbox."
        });
      } catch (error) {
        console.error("[Auth] Resend verification failed:", error);
        res.status(500).json({ error: "Failed to resend verification email" });
      }
    }
  );
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ error: "Email is required" });
        return;
      }
      const user = await getUserByEmail(email);
      if (!user || !user.passwordHash) {
        res.json({
          success: true,
          message: "If that email is registered, a password reset link has been sent."
        });
        return;
      }
      const resetToken = randomUUID().replace(/-/g, "");
      const resetExpiry = new Date(Date.now() + 60 * 60 * 1e3);
      const dbInstance = await getDb();
      if (dbInstance) {
        const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const { eq: eq3 } = await import("drizzle-orm");
        await dbInstance.update(users2).set({
          passwordResetToken: resetToken,
          passwordResetExpiry: resetExpiry
        }).where(eq3(users2.id, user.id));
      }
      const origin = req.headers.origin || `${req.protocol}://${req.headers.host}`;
      const resetUrl = `${origin}/reset-password?token=${resetToken}`;
      try {
        await sendPasswordResetEmail(
          email,
          user.name || "User",
          resetToken,
          origin
        );
      } catch (emailErr) {
        console.error("[Auth] Failed to send reset email:", emailErr);
      }
      res.json({
        success: true,
        message: "If that email is registered, a password reset link has been sent."
      });
    } catch (error) {
      console.error("[Auth] Forgot password failed:", error);
      res.status(500).json({ error: "Failed to process request" });
    }
  });
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      if (!token || !password) {
        res.status(400).json({ error: "Token and new password are required" });
        return;
      }
      if (!isStrongPassword(password)) {
        res.status(400).json({
          error: "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character (!@#$%^&*)"
        });
        return;
      }
      const dbInstance = await getDb();
      if (!dbInstance) {
        res.status(500).json({ error: "Database unavailable" });
        return;
      }
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      const result = await dbInstance.select().from(users2).where(eq3(users2.passwordResetToken, token)).limit(1);
      const user = result[0];
      if (!user) {
        res.status(400).json({ error: "Invalid or expired reset link" });
        return;
      }
      if (user.passwordResetExpiry && user.passwordResetExpiry < /* @__PURE__ */ new Date()) {
        res.status(400).json({
          error: "Reset link has expired. Please request a new one.",
          expired: true
        });
        return;
      }
      const newHash = await hashPassword(password);
      await dbInstance.update(users2).set({
        passwordHash: newHash,
        passwordResetToken: null,
        passwordResetExpiry: null
      }).where(eq3(users2.id, user.id));
      res.json({
        success: true,
        message: "Password reset successfully. You can now log in."
      });
    } catch (error) {
      console.error("[Auth] Reset password failed:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: "Email and password are required" });
        return;
      }
      const user = await getUserByEmail(email);
      if (!user || !user.passwordHash) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
      }
      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
      }
      if (!user.emailVerified) {
        res.status(403).json({
          error: "Please verify your email before logging in. Check your inbox for the verification link.",
          requiresVerification: true,
          email: user.email
        });
        return;
      }
      await upsertUser({
        openId: user.openId,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await createSessionToken(
        user.openId,
        user.name || ""
      );
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS
      });
      res.json({ success: true });
    } catch (error) {
      console.error("[Auth] Login failed:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });
}

// server/routers.ts
init_const();

// server/_core/systemRouter.ts
init_notification();
import { z } from "zod";

// server/_core/trpc.ts
init_const();
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
init_db();
import { TRPCError as TRPCError3 } from "@trpc/server";
import { z as z2 } from "zod";

// server/ml-predict.ts
import * as fs from "fs";
import * as path from "path";
var CLASS_LABELS = [1, 2, 3, 4, 5, 6];
var FEATURE_ORDER = [
  "accuracy",
  "score",
  "correct_count",
  "wrong_count",
  "wrong_ratio",
  "avg_time_per_q",
  "total_time",
  "time_std",
  "time_variance",
  "time_efficiency",
  "consistency_score",
  "fast_correct_ratio",
  "total_questions",
  "points_earned",
  "avg_difficulty",
  "total_hints",
  "avg_hints_per_q",
  "hint_dependency",
  "attempts_count"
];
var _model = null;
function loadModel() {
  if (_model) return _model;
  try {
    const modelPath = path.resolve("ml/random_forest_model.json");
    if (fs.existsSync(modelPath)) {
      const data = fs.readFileSync(modelPath, "utf-8");
      _model = JSON.parse(data);
      console.log(`[ML] Loaded Random Forest model: ${_model.n_trees_exported} trees, ${_model.n_classes} classes`);
      return _model;
    }
  } catch (err) {
    console.warn("[ML] Failed to load Random Forest model:", err);
  }
  return null;
}
function traverseTree(tree, featureValues) {
  let node = tree;
  while (node.type === "split") {
    node = featureValues[node.feature] <= node.threshold ? node.left : node.right;
  }
  return { classIdx: node.class };
}
function randomForestPredict(features) {
  const model = loadModel();
  const featureValues = FEATURE_ORDER.map((key) => features[key]);
  if (!model || !model.trees || model.trees.length === 0) {
    return fallbackPredict(features);
  }
  const votes = new Array(CLASS_LABELS.length).fill(0);
  for (const tree of model.trees) {
    const { classIdx } = traverseTree(tree, featureValues);
    if (classIdx >= 0 && classIdx < votes.length) {
      votes[classIdx] += 1;
    }
  }
  const winnerIdx = votes.indexOf(Math.max(...votes));
  const confidence = votes[winnerIdx] / model.trees.length;
  const level = CLASS_LABELS[winnerIdx];
  return { level, confidence };
}
function fallbackPredict(features) {
  const { accuracy } = features;
  let level;
  if (accuracy >= 0.9) level = 5;
  else if (accuracy >= 0.75) level = 4;
  else if (accuracy >= 0.6) level = 3;
  else if (accuracy >= 0.45) level = 2;
  else level = 1;
  return { level, confidence: 0.6 };
}
function calculateFeatures(params) {
  const {
    totalQuestions,
    correctAnswers,
    timeTakenPerQuestion,
    pointsEarned,
    avgDifficulty = 30,
    currentLevel = 1
  } = params;
  const n = totalQuestions;
  const wrong = n - correctAnswers;
  const accuracy = n > 0 ? correctAnswers / n : 0;
  const wrong_ratio = n > 0 ? wrong / n : 0;
  const times = timeTakenPerQuestion.length > 0 ? timeTakenPerQuestion : [120];
  const total_time = times.reduce((a, b) => a + b, 0);
  const avg_time_per_q = total_time / times.length;
  const time_std = calcStd(times);
  const time_variance = calcVariance(times);
  const time_efficiency = avg_time_per_q > 0 ? Math.min(accuracy / (avg_time_per_q / 120), 5) : 0;
  const correctnessArr = [
    ...Array(correctAnswers).fill(1),
    ...Array(wrong).fill(0)
  ];
  const consistency_score = n > 1 ? 1 - calcStd(correctnessArr) : 1;
  const medianTime = median(times);
  const fast_correct_ratio = accuracy * (times.filter((t2) => t2 <= medianTime).length / times.length);
  return {
    accuracy: round4(accuracy),
    score: correctAnswers,
    correct_count: correctAnswers,
    wrong_count: wrong,
    wrong_ratio: round4(wrong_ratio),
    avg_time_per_q: round2(avg_time_per_q),
    total_time: round2(total_time),
    time_std: round2(time_std),
    time_variance: round2(time_variance),
    time_efficiency: round4(time_efficiency),
    consistency_score: round4(consistency_score),
    fast_correct_ratio: round4(fast_correct_ratio),
    total_questions: n,
    points_earned: round2(pointsEarned),
    avg_difficulty: round2(avgDifficulty),
    // Placement test: no hints, no multiple attempts
    total_hints: 0,
    avg_hints_per_q: 0,
    hint_dependency: 0,
    attempts_count: 1
  };
}
function predict(features, currentLevel = 1) {
  const { level, confidence } = randomForestPredict(features);
  const { accuracy, time_efficiency, consistency_score } = features;
  let predictedAction;
  if (level > currentLevel) predictedAction = "Harder";
  else if (level < currentLevel) predictedAction = "Easier";
  else predictedAction = "Same";
  let reasoning;
  if (predictedAction === "Harder") {
    reasoning = `Random Forest recommends Level ${level} (confidence: ${(confidence * 100).toFixed(0)}%). Strong placement test performance \u2014 accuracy: ${(accuracy * 100).toFixed(1)}%, time efficiency: ${time_efficiency.toFixed(2)}. Student is ready for a more challenging level.`;
  } else if (predictedAction === "Easier") {
    reasoning = `Random Forest recommends Level ${level} (confidence: ${(confidence * 100).toFixed(0)}%). Placement test indicates difficulty \u2014 accuracy: ${(accuracy * 100).toFixed(1)}%, consistency: ${(consistency_score * 100).toFixed(1)}%. Recommending an easier starting level.`;
  } else {
    reasoning = `Random Forest recommends Level ${level} (confidence: ${(confidence * 100).toFixed(0)}%). Balanced placement test performance \u2014 accuracy: ${(accuracy * 100).toFixed(1)}%, consistency: ${(consistency_score * 100).toFixed(1)}%. Current level is appropriate.`;
  }
  return {
    predictedLevel: level,
    predictedAction,
    confidence: Math.round(confidence * 100) / 100,
    features,
    reasoning
  };
}
function calcVariance(arr) {
  if (arr.length <= 1) return 0;
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  return arr.reduce((s, v) => s + (v - mean) ** 2, 0) / (arr.length - 1);
}
function calcStd(arr) {
  return Math.sqrt(calcVariance(arr));
}
function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
function round2(v) {
  return Math.round(v * 100) / 100;
}
function round4(v) {
  return Math.round(v * 1e4) / 1e4;
}

// server/ml-retrain.ts
init_db();
init_schema();
init_notification();
import { spawn } from "child_process";
import fs2 from "fs";
import path2 from "path";
import { eq as eq2, desc as desc2, sql as sql2 } from "drizzle-orm";
var ML_DIR = path2.resolve(process.cwd(), "ml");
var RETRAIN_SCRIPT = path2.join(ML_DIR, "retrain_model.py");
var PROJECT_VENV_PYTHON = path2.resolve(
  process.cwd(),
  ".venv",
  "bin",
  "python"
);
function resolvePythonCommand() {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  if (fs2.existsSync(PROJECT_VENV_PYTHON)) return PROJECT_VENV_PYTHON;
  return "python3";
}
var AUTO_RETRAIN_THRESHOLD = 100;
async function createRetrainingJob(trigger, newSamplesSince = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(retrainingJobs).values({
    status: "pending",
    progress: 0,
    trigger,
    newSamplesSince
  });
  const jobId = result.insertId;
  return jobId;
}
async function startRetraining(jobId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const dbUrl = process.env.DATABASE_URL || "";
  await db.update(retrainingJobs).set({ status: "running", startedAt: /* @__PURE__ */ new Date() }).where(eq2(retrainingJobs.id, jobId));
  return new Promise((resolve2, reject) => {
    const proc = spawn(
      resolvePythonCommand(),
      [RETRAIN_SCRIPT, "--job-id", String(jobId), "--db-url", dbUrl],
      {
        env: { ...process.env },
        cwd: process.cwd()
      }
    );
    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (data) => {
      const line = data.toString();
      stdout += line;
      process.stdout.write(`[ML Retrain] ${line}`);
    });
    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });
    proc.on("close", async (code) => {
      if (code === 0) {
        console.log(`[ML Retrain] Job ${jobId} completed successfully`);
        try {
          const completedJob = await getJobById(jobId);
          const prevJobs = db ? await db.select().from(retrainingJobs).where(eq2(retrainingJobs.status, "completed")).orderBy(desc2(retrainingJobs.completedAt)).limit(2) : [];
          const prevAcc = prevJobs.length > 1 ? prevJobs[1].testAccuracy : null;
          const newAcc = completedJob?.testAccuracy ?? null;
          const trigger = completedJob?.trigger === "auto" ? "Auto (100+ new students)" : "Manual";
          const accLine = newAcc !== null ? `New Test Accuracy: **${newAcc.toFixed(1)}%**${prevAcc !== null ? ` (was ${prevAcc.toFixed(1)}%, \u0394 ${newAcc - prevAcc >= 0 ? "+" : ""}${(newAcc - prevAcc).toFixed(1)}%)` : ""}` : "Accuracy not available";
          await notifyOwner({
            title: `\u2705 ML Model Retraining Completed (Job #${jobId})`,
            content: `Trigger: ${trigger}
${accLine}
Samples used: ${completedJob?.newSamplesSince ?? "N/A"} new students
Completed at: ${(/* @__PURE__ */ new Date()).toLocaleString()}`
          });
        } catch (notifyErr) {
          console.warn("[ML Retrain] Failed to send notification:", notifyErr);
        }
        resolve2();
      } else {
        const errorMsg = stderr || `Process exited with code ${code}`;
        console.error(`[ML Retrain] Job ${jobId} failed: ${errorMsg}`);
        try {
          if (db) {
            await db.update(retrainingJobs).set({
              status: "failed",
              errorMessage: errorMsg.slice(0, 500),
              completedAt: /* @__PURE__ */ new Date()
            }).where(eq2(retrainingJobs.id, jobId));
          }
        } catch {
        }
        reject(new Error(errorMsg));
      }
    });
    proc.on("error", async (err) => {
      console.error(`[ML Retrain] Failed to spawn process: ${err.message}`);
      try {
        if (db) {
          await db.update(retrainingJobs).set({
            status: "failed",
            errorMessage: err.message,
            completedAt: /* @__PURE__ */ new Date()
          }).where(eq2(retrainingJobs.id, jobId));
        }
      } catch {
      }
      reject(err);
    });
  });
}
async function getLatestJob() {
  const db = await getDb();
  if (!db) return null;
  const jobs = await db.select().from(retrainingJobs).orderBy(desc2(retrainingJobs.createdAt)).limit(1);
  return jobs[0] || null;
}
async function getJobById(jobId) {
  const db = await getDb();
  if (!db) return null;
  const jobs = await db.select().from(retrainingJobs).where(eq2(retrainingJobs.id, jobId)).limit(1);
  return jobs[0] || null;
}
async function getRetrainingHistory(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(retrainingJobs).orderBy(desc2(retrainingJobs.createdAt)).limit(limit);
}
async function checkAutoRetrain() {
  const db = await getDb();
  if (!db) return null;
  const lastJobs = await db.select().from(retrainingJobs).where(eq2(retrainingJobs.status, "completed")).orderBy(desc2(retrainingJobs.completedAt)).limit(1);
  const lastJob = lastJobs[0];
  const runningJobs = await db.select().from(retrainingJobs).where(eq2(retrainingJobs.status, "running")).limit(1);
  if (runningJobs.length > 0) return null;
  let newStudents;
  if (lastJob?.completedAt) {
    const [countResult] = await db.execute(
      sql2`SELECT COUNT(DISTINCT userId) as cnt FROM challenge_attempts WHERE createdAt > ${lastJob.completedAt}`
    );
    newStudents = Number(countResult?.[0]?.cnt ?? 0);
  } else {
    const [countResult] = await db.execute(
      sql2`SELECT COUNT(DISTINCT userId) as cnt FROM challenge_attempts`
    );
    newStudents = Number(countResult?.[0]?.cnt ?? 0);
  }
  if (newStudents >= AUTO_RETRAIN_THRESHOLD) {
    console.log(
      `[ML Auto-Retrain] Triggering retraining: ${newStudents} new students`
    );
    const jobId = await createRetrainingJob("auto", newStudents);
    startRetraining(jobId).catch((err) => {
      console.error(
        `[ML Auto-Retrain] Background retraining failed: ${err.message}`
      );
    });
    return jobId;
  }
  return null;
}
async function getNewSamplesCount() {
  const db = await getDb();
  if (!db)
    return {
      newSamples: 0,
      threshold: AUTO_RETRAIN_THRESHOLD,
      lastRetrained: null
    };
  const lastJobs = await db.select().from(retrainingJobs).where(eq2(retrainingJobs.status, "completed")).orderBy(desc2(retrainingJobs.completedAt)).limit(1);
  const lastJob = lastJobs[0];
  let newSamples;
  if (lastJob?.completedAt) {
    const [countResult] = await db.execute(
      sql2`SELECT COUNT(DISTINCT userId) as cnt FROM challenge_attempts WHERE createdAt > ${lastJob.completedAt}`
    );
    newSamples = Number(countResult?.[0]?.cnt ?? 0);
  } else {
    const [countResult] = await db.execute(
      sql2`SELECT COUNT(DISTINCT userId) as cnt FROM challenge_attempts`
    );
    newSamples = Number(countResult?.[0]?.cnt ?? 0);
  }
  return {
    newSamples,
    threshold: AUTO_RETRAIN_THRESHOLD,
    lastRetrained: lastJob?.completedAt ?? null
  };
}

// server/routers.ts
var adminProcedure2 = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError3({
      code: "FORBIDDEN",
      message: "Admin access required"
    });
  }
  return next({ ctx });
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
  }),
  // ===== CONTACT =====
  contact: router({
    submit: publicProcedure.input(
      z2.object({
        name: z2.string().min(2).max(100),
        email: z2.string().email(),
        subject: z2.string().min(3).max(200),
        message: z2.string().min(10).max(5e3)
      })
    ).mutation(async ({ input }) => {
      const savedId = await saveContactMessage({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message
      });
      await sendContactMessageEmail({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message
      });
      return {
        success: true,
        messageId: savedId,
        persisted: savedId !== null
      };
    })
  }),
  // ===== CATEGORIES =====
  categories: router({
    list: publicProcedure.query(async () => {
      return getAllCategories();
    }),
    getById: publicProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      return getCategoryById(input.id);
    })
  }),
  // ===== PRACTICAL LABS =====
  labs: router({
    list: protectedProcedure.query(async () => {
      return getAllPracticalLabs();
    }),
    getBySlug: protectedProcedure.input(z2.object({ slug: z2.string().min(1) })).query(async ({ input }) => {
      const lab = await getPracticalLabBySlug(input.slug);
      if (!lab) {
        throw new TRPCError3({ code: "NOT_FOUND", message: "Lab not found" });
      }
      const instructions = Array.isArray(lab.instructions) ? lab.instructions.map((step) => String(step)) : [];
      return {
        id: lab.id,
        slug: lab.slug,
        title: lab.title,
        description: lab.description,
        difficulty: lab.difficulty,
        color: lab.color,
        instructions
      };
    })
  }),
  // ===== QUESTIONS =====
  questions: router({
    getForPlacement: protectedProcedure.input(z2.object({ categoryId: z2.number() })).query(async ({ input }) => {
      const qs = await getPlacementQuestions(input.categoryId);
      return qs.map((q) => ({
        id: q.externalId ?? q.id,
        question: q.question,
        title: q.title,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        points: q.points,
        difficulty: q.difficulty
      }));
    }),
    getForChallenge: protectedProcedure.input(z2.object({ categoryId: z2.number(), level: z2.number() })).query(async ({ input }) => {
      const qs = await getQuestionsByCategory(
        input.categoryId,
        input.level,
        10
      );
      return qs.map((q) => ({
        id: q.externalId ?? q.id,
        question: q.question,
        title: q.title,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        points: q.points,
        difficulty: q.difficulty,
        hint: q.hint ?? null
      }));
    }),
    checkAnswer: protectedProcedure.input(z2.object({ questionId: z2.number(), answer: z2.string() })).mutation(async ({ input }) => {
      const q = await getQuestionByAnyId(input.questionId);
      if (!q)
        throw new TRPCError3({
          code: "NOT_FOUND",
          message: "Question not found"
        });
      const isCorrect = q.correctAnswer.toUpperCase() === input.answer.toUpperCase();
      return { isCorrect, correctAnswer: q.correctAnswer, points: q.points };
    }),
    // Admin: list all questions
    listAll: adminProcedure2.input(
      z2.object({
        page: z2.number().default(1),
        pageSize: z2.number().default(50),
        categoryId: z2.number().optional()
      })
    ).query(async ({ input }) => {
      return getAllQuestions(input.page, input.pageSize, input.categoryId);
    }),
    // Admin: create question
    create: adminProcedure2.input(
      z2.object({
        categoryId: z2.number(),
        challengeId: z2.number(),
        level: z2.number(),
        title: z2.string(),
        question: z2.string(),
        optionA: z2.string(),
        optionB: z2.string(),
        optionC: z2.string(),
        optionD: z2.string(),
        correctAnswer: z2.string(),
        hint: z2.string().optional(),
        points: z2.number(),
        difficulty: z2.number()
      })
    ).mutation(async ({ input }) => {
      await createQuestion(input);
      return { success: true };
    }),
    // Admin: update question
    update: adminProcedure2.input(
      z2.object({
        id: z2.number(),
        data: z2.object({
          categoryId: z2.number().optional(),
          level: z2.number().optional(),
          title: z2.string().optional(),
          question: z2.string().optional(),
          optionA: z2.string().optional(),
          optionB: z2.string().optional(),
          optionC: z2.string().optional(),
          optionD: z2.string().optional(),
          correctAnswer: z2.string().optional(),
          hint: z2.string().nullable().optional(),
          points: z2.number().optional(),
          difficulty: z2.number().optional()
        })
      })
    ).mutation(async ({ input }) => {
      await updateQuestion(input.id, input.data);
      return { success: true };
    }),
    // Admin: delete question (permanent)
    delete: adminProcedure2.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      await deleteQuestion(input.id);
      return { success: true };
    }),
    // Admin: soft delete question (recoverable - sets deletedAt)
    softDelete: adminProcedure2.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { questions: questions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      await dbInstance.update(questions2).set({ deletedAt: /* @__PURE__ */ new Date() }).where(eq3(questions2.id, input.id));
      return { success: true };
    }),
    // Admin: restore soft-deleted question
    restore: adminProcedure2.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { questions: questions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      await dbInstance.update(questions2).set({ deletedAt: null }).where(eq3(questions2.id, input.id));
      return { success: true };
    }),
    // Admin: list soft-deleted questions for rollback
    listDeleted: adminProcedure2.query(async () => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { questions: questions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { isNotNull } = await import("drizzle-orm");
      const deleted = await dbInstance.select({
        id: questions2.id,
        title: questions2.title,
        categoryId: questions2.categoryId,
        level: questions2.level,
        deletedAt: questions2.deletedAt
      }).from(questions2).where(isNotNull(questions2.deletedAt)).limit(100);
      return deleted;
    })
  }),
  // ===== PLACEMENT TEST =====
  placement: router({
    submit: protectedProcedure.input(
      z2.object({
        categoryId: z2.number(),
        answers: z2.array(
          z2.object({
            questionId: z2.number(),
            answer: z2.string(),
            timeTaken: z2.number()
          })
        ),
        chosenLevel: z2.enum(["Easy", "Medium", "Hard"])
      })
    ).mutation(async ({ ctx, input }) => {
      let correctCount = 0;
      let totalTime = 0;
      for (const ans of input.answers) {
        const q = await getQuestionByAnyId(ans.questionId);
        if (q && q.correctAnswer.toUpperCase() === ans.answer.toUpperCase()) {
          correctCount++;
        }
        totalTime += ans.timeTaken;
      }
      const score = correctCount / input.answers.length * 100;
      let recommendedLevel;
      if (score < 40) recommendedLevel = "Easy";
      else if (score <= 70) recommendedLevel = "Medium";
      else recommendedLevel = "Hard";
      await savePlacementResult({
        userId: ctx.user.id,
        categoryId: input.categoryId,
        score,
        totalQuestions: input.answers.length,
        correctAnswers: correctCount,
        timeTaken: totalTime,
        recommendedLevel,
        chosenLevel: input.chosenLevel
      });
      return {
        score,
        correctCount,
        totalQuestions: input.answers.length,
        recommendedLevel
      };
    }),
    getResults: protectedProcedure.query(async ({ ctx }) => {
      return getUserPlacementResults(ctx.user.id);
    })
  }),
  // ===== CHALLENGE =====
  challenge: router({
    submit: protectedProcedure.input(
      z2.object({
        categoryId: z2.number(),
        level: z2.number(),
        responses: z2.array(
          z2.object({
            questionId: z2.number(),
            selectedAnswer: z2.string(),
            isCorrect: z2.boolean(),
            timeTaken: z2.number(),
            hintsUsed: z2.number(),
            attempts: z2.number()
          })
        )
      })
    ).mutation(async ({ ctx, input }) => {
      const normalizedResponses = await Promise.all(
        input.responses.map(async (r) => {
          const q = await getQuestionByAnyId(r.questionId);
          const isCorrect = q ? q.correctAnswer.toUpperCase() === r.selectedAnswer.toUpperCase() : false;
          return {
            ...r,
            questionId: q?.id ?? r.questionId,
            isCorrect,
            points: q?.points ?? 10
          };
        })
      );
      const totalQuestions = normalizedResponses.length;
      const correctAnswers = normalizedResponses.filter(
        (r) => r.isCorrect
      ).length;
      const accuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0;
      const totalTime = normalizedResponses.reduce(
        (sum2, r) => sum2 + r.timeTaken,
        0
      );
      const avgTimePerQ = totalQuestions > 0 ? totalTime / totalQuestions : 0;
      const totalHints = normalizedResponses.reduce(
        (sum2, r) => sum2 + r.hintsUsed,
        0
      );
      const avgHintsPerQ = totalQuestions > 0 ? totalHints / totalQuestions : 0;
      const totalAttempts = normalizedResponses.reduce(
        (sum2, r) => sum2 + r.attempts,
        0
      );
      const score = correctAnswers;
      const pointsEarned = normalizedResponses.reduce(
        (sum2, r) => r.isCorrect ? sum2 + r.points : sum2,
        0
      );
      const passed = accuracy >= 0.5;
      const attemptId = await createChallengeAttempt({
        userId: ctx.user.id,
        categoryId: input.categoryId,
        level: input.level,
        totalQuestions,
        correctAnswers,
        accuracy,
        totalTime,
        avgTimePerQuestion: avgTimePerQ,
        totalHints,
        avgHintsPerQuestion: avgHintsPerQ,
        totalAttempts,
        score,
        pointsEarned,
        passed
      });
      await saveQuestionResponses(
        normalizedResponses.map((r) => ({
          attemptId,
          userId: ctx.user.id,
          questionId: r.questionId,
          selectedAnswer: r.selectedAnswer,
          isCorrect: r.isCorrect,
          timeTaken: r.timeTaken,
          hintsUsed: r.hintsUsed,
          attempts: r.attempts
        }))
      );
      await updateUserStats(ctx.user.id, pointsEarned);
      const previousAttempts = await getUserChallengeAttempts(
        ctx.user.id,
        input.categoryId
      );
      const previousAttempt = previousAttempts.length > 1 ? previousAttempts[1] : null;
      const features = calculateFeatures({
        totalQuestions,
        correctAnswers,
        timeTakenPerQuestion: normalizedResponses.map((r) => r.timeTaken),
        pointsEarned,
        avgDifficulty: 30,
        currentLevel: input.level
      });
      const prediction = predict(features, input.level);
      await savePrediction({
        userId: ctx.user.id,
        attemptId,
        categoryId: input.categoryId,
        currentLevel: input.level,
        predictedAction: prediction.predictedAction,
        confidence: prediction.confidence,
        features: prediction.features
      });
      let nextLevel = prediction.predictedLevel ?? input.level;
      if (nextLevel < 1) nextLevel = 1;
      if (nextLevel > 6) nextLevel = 6;
      if (nextLevel !== input.level) {
        await saveLevelProgression({
          userId: ctx.user.id,
          categoryId: input.categoryId,
          fromLevel: input.level,
          toLevel: nextLevel,
          reason: prediction.reasoning
        });
        await updateUserLevel(ctx.user.id, nextLevel);
      }
      checkAutoRetrain().catch((err) => {
        console.error(`[ML Auto-Retrain] Check failed: ${err.message}`);
      });
      return {
        attemptId,
        totalQuestions,
        correctAnswers,
        accuracy,
        totalTime,
        pointsEarned,
        passed,
        prediction: {
          action: prediction.predictedAction,
          confidence: prediction.confidence,
          reasoning: prediction.reasoning,
          nextLevel
        }
      };
    }),
    history: protectedProcedure.input(z2.object({ categoryId: z2.number().optional() }).optional()).query(async ({ ctx, input }) => {
      return getUserChallengeAttempts(ctx.user.id, input?.categoryId);
    })
  }),
  // ===== DASHBOARD =====
  dashboard: router({
    studentStats: protectedProcedure.query(async ({ ctx }) => {
      return getUserDashboardStats(ctx.user.id);
    }),
    leaderboard: publicProcedure.input(z2.object({ limit: z2.number().default(10) }).optional()).query(async ({ input }) => {
      return getLeaderboard(input?.limit ?? 10);
    }),
    publicStats: publicProcedure.query(async () => {
      return getPublicStats();
    }),
    mlOverview: publicProcedure.query(async () => {
      try {
        const fs4 = await import("fs");
        const path5 = await import("path");
        const evaluationPath = path5.resolve("ml/evaluation_results.json");
        const comparisonPath = path5.resolve("ml/results.json");
        const evaluation = fs4.existsSync(evaluationPath) ? JSON.parse(fs4.readFileSync(evaluationPath, "utf-8")) : null;
        const comparisonSource = fs4.existsSync(comparisonPath) ? JSON.parse(fs4.readFileSync(comparisonPath, "utf-8")) : null;
        const topFeatures = Array.isArray(evaluation?.feature_importances) ? evaluation.feature_importances.map((item) => ({
          feature: String(item.feature ?? ""),
          importance: Number(item.importance ?? 0)
        })).filter((item) => item.feature).sort(
          (left, right) => right.importance - left.importance
        ).slice(0, 8) : [];
        const classificationReport = evaluation?.classification_report ? Object.entries(evaluation.classification_report).filter(([label, value]) => {
          if (label === "accuracy") return false;
          return value && typeof value === "object";
        }).map(([label, metrics]) => {
          const reportMetrics = metrics;
          return {
            label,
            precision: Number(reportMetrics.precision ?? 0),
            recall: Number(reportMetrics.recall ?? 0),
            f1Score: Number(reportMetrics["f1-score"] ?? 0),
            support: Number(reportMetrics.support ?? 0)
          };
        }) : [];
        const modelComparison = comparisonSource && typeof comparisonSource === "object" ? Object.entries(comparisonSource).map(([name, metrics]) => {
          const values = metrics;
          return {
            name,
            trainAccuracy: Number(values.train_acc ?? 0),
            testAccuracy: Number(values.test_acc ?? 0),
            gap: Number(values.gap ?? 0),
            cvMean: Number(values.cv_mean ?? 0),
            scaled: Boolean(values.scaled)
          };
        }).sort((left, right) => right.testAccuracy - left.testAccuracy) : [];
        if (!evaluation && modelComparison.length === 0) {
          return null;
        }
        return {
          model: String(
            evaluation?.model ?? modelComparison[0]?.name ?? "Unknown"
          ),
          version: evaluation?.version ? String(evaluation.version) : null,
          nEstimators: Number(evaluation?.n_estimators ?? 0),
          totalSamples: Number(evaluation?.total_samples ?? 0),
          trainAccuracy: Number(evaluation?.train_accuracy ?? 0),
          testAccuracy: Number(
            evaluation?.test_accuracy ?? modelComparison[0]?.testAccuracy ?? 0
          ),
          unseenAccuracy: Number(evaluation?.unseen_accuracy ?? 0),
          cvMeanAccuracy: Number(
            evaluation?.cv_mean_accuracy ?? modelComparison[0]?.cvMean ?? 0
          ),
          retrainedAt: evaluation?.retrained_at ? String(evaluation.retrained_at) : null,
          topFeatures,
          classificationReport,
          confusionMatrix: Array.isArray(evaluation?.confusion_matrix) ? evaluation.confusion_matrix : [],
          modelComparison
        };
      } catch (error) {
        console.error("[ML] Failed to load overview:", error);
        return null;
      }
    })
  }),
  // ===== ADMIN =====
  admin: router({
    stats: adminProcedure2.query(async () => {
      return getAdminStats();
    }),
    updateUserRole: adminProcedure2.input(z2.object({ userId: z2.number(), role: z2.enum(["user", "admin"]) })).mutation(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      await dbInstance.update(users2).set({ role: input.role }).where(eq3(users2.id, input.userId));
      return { success: true };
    }),
    // Admin: block or unblock a user
    setUserBlocked: adminProcedure2.input(z2.object({ userId: z2.number(), isBlocked: z2.boolean() })).mutation(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      await dbInstance.update(users2).set({ isBlocked: input.isBlocked }).where(eq3(users2.id, input.userId));
      return { success: true };
    }),
    // Admin: list feedback submissions
    listFeedback: adminProcedure2.input(
      z2.object({
        page: z2.number().default(1),
        pageSize: z2.number().default(20)
      }).optional()
    ).query(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { feedbacks: feedbacks2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { desc: desc3 } = await import("drizzle-orm");
      const page = input?.page ?? 1;
      const pageSize = input?.pageSize ?? 20;
      const rows = await dbInstance.select().from(feedbacks2).orderBy(desc3(feedbacks2.createdAt)).limit(pageSize).offset((page - 1) * pageSize);
      return rows;
    }),
    // Admin: mark feedback as read
    markFeedbackRead: adminProcedure2.input(z2.object({ id: z2.number() })).mutation(async ({ input }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { feedbacks: feedbacks2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq3 } = await import("drizzle-orm");
      await dbInstance.update(feedbacks2).set({ isRead: true }).where(eq3(feedbacks2.id, input.id));
      return { success: true };
    }),
    contactMessages: adminProcedure2.input(
      z2.object({
        page: z2.number().default(1),
        pageSize: z2.number().default(20)
      }).optional()
    ).query(async ({ input }) => {
      return getContactMessages(input?.page ?? 1, input?.pageSize ?? 20);
    }),
    // Export all challenge attempts with 17 ML features + predictions as CSV data
    exportAllData: adminProcedure2.query(async () => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { challengeAttempts: challengeAttempts2, predictions: predictions2, users: users2, categories: categories2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { desc: desc3, eq: eq3 } = await import("drizzle-orm");
      const attempts = await dbInstance.select({
        attemptId: challengeAttempts2.id,
        userId: challengeAttempts2.userId,
        userName: users2.name,
        userEmail: users2.email,
        categoryId: challengeAttempts2.categoryId,
        categoryName: categories2.name,
        level: challengeAttempts2.level,
        totalQuestions: challengeAttempts2.totalQuestions,
        correctAnswers: challengeAttempts2.correctAnswers,
        accuracy: challengeAttempts2.accuracy,
        totalTime: challengeAttempts2.totalTime,
        avgTimePerQuestion: challengeAttempts2.avgTimePerQuestion,
        totalHints: challengeAttempts2.totalHints,
        avgHintsPerQuestion: challengeAttempts2.avgHintsPerQuestion,
        totalAttempts: challengeAttempts2.totalAttempts,
        score: challengeAttempts2.score,
        pointsEarned: challengeAttempts2.pointsEarned,
        passed: challengeAttempts2.passed,
        completedAt: challengeAttempts2.completedAt
      }).from(challengeAttempts2).leftJoin(users2, eq3(challengeAttempts2.userId, users2.id)).leftJoin(categories2, eq3(challengeAttempts2.categoryId, categories2.id)).orderBy(desc3(challengeAttempts2.completedAt));
      const allPredictions = await dbInstance.select().from(predictions2).orderBy(desc3(predictions2.createdAt));
      const predMap = /* @__PURE__ */ new Map();
      for (const p of allPredictions) {
        predMap.set(p.attemptId, p);
      }
      const rows = attempts.map((a) => {
        const pred = predMap.get(a.attemptId);
        const features = pred?.features || {};
        return {
          attempt_id: a.attemptId,
          user_id: a.userId,
          user_name: a.userName || "",
          user_email: a.userEmail || "",
          category_id: a.categoryId,
          category_name: a.categoryName || "",
          level: a.level,
          total_questions: a.totalQuestions,
          correct_answers: a.correctAnswers,
          score: a.score,
          points_earned: a.pointsEarned,
          passed: a.passed ? "Yes" : "No",
          completed_at: a.completedAt ? new Date(a.completedAt).toISOString() : "",
          // 17 ML Features
          accuracy: features.accuracy ?? a.accuracy,
          avg_time_per_q: features.avg_time_per_q ?? a.avgTimePerQuestion,
          total_time: features.total_time ?? a.totalTime,
          time_variance: features.time_variance ?? 0,
          total_hints: features.total_hints ?? a.totalHints,
          avg_hints_per_q: features.avg_hints_per_q ?? a.avgHintsPerQuestion,
          hints_variance: features.hints_variance ?? 0,
          current_difficulty: features.current_difficulty ?? a.level,
          category_encoded: features.category_encoded ?? a.categoryId - 1,
          previous_difficulty: features.previous_difficulty ?? a.level,
          time_efficiency: features.time_efficiency ?? 0,
          hint_dependency: features.hint_dependency ?? 0,
          consistency_score: features.consistency_score ?? 0,
          attempts_count: features.attempts_count ?? a.totalAttempts,
          avg_previous_score: features.avg_previous_score ?? a.score,
          correct_count: features.correct_count ?? a.correctAnswers,
          // Prediction
          predicted_action: pred?.predictedAction || "",
          prediction_confidence: pred?.confidence ?? 0
        };
      });
      return { rows, total: rows.length };
    }),
    // Get ML evaluation results
    mlEvaluation: adminProcedure2.query(async () => {
      try {
        const fs4 = await import("fs");
        const path5 = await import("path");
        const evalPath = path5.resolve("ml/evaluation_results.json");
        if (fs4.existsSync(evalPath)) {
          const data = JSON.parse(fs4.readFileSync(evalPath, "utf-8"));
          return data;
        }
        return null;
      } catch {
        return null;
      }
    }),
    // ── ML Retraining ──────────────────────────────────────────────────────
    // Trigger manual retraining
    triggerRetrain: adminProcedure2.mutation(async () => {
      const jobId = await createRetrainingJob("manual", 0);
      startRetraining(jobId).catch((err) => {
        console.error(`[Retrain] Job ${jobId} failed: ${err.message}`);
      });
      return { jobId, message: "Retraining started" };
    }),
    // Get current retraining job status
    retrainStatus: adminProcedure2.input(z2.object({ jobId: z2.number().optional() }).optional()).query(async ({ input }) => {
      const job = input?.jobId ? await getJobById(input.jobId) : await getLatestJob();
      const samplesInfo = await getNewSamplesCount();
      return { job, samplesInfo };
    }),
    // Get retraining history
    retrainHistory: adminProcedure2.query(async () => {
      return getRetrainingHistory(10);
    }),
    predictionHistory: adminProcedure2.input(
      z2.object({ limit: z2.number().min(1).max(100).default(20) }).optional()
    ).query(async ({ input }) => {
      return getRecentPredictionsForAdmin(input?.limit ?? 20);
    })
  }),
  // ===== PROFILE =====
  profile: router({
    // Get full profile data for the logged-in student
    get: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user)
        throw new TRPCError3({ code: "NOT_FOUND", message: "User not found" });
      const dashStats = await getUserDashboardStats(ctx.user.id);
      const attempts = await getUserChallengeAttempts(ctx.user.id);
      const totalAttempts = attempts.length;
      const passedAttempts = attempts.filter((a) => a.passed).length;
      const avgAccuracy = totalAttempts > 0 ? attempts.reduce((sum2, a) => sum2 + a.accuracy, 0) / totalAttempts : 0;
      const totalCorrect = attempts.reduce((s, a) => s + a.correctAnswers, 0);
      const totalQs = attempts.reduce((s, a) => s + a.totalQuestions, 0);
      const precision = totalQs > 0 ? totalCorrect / totalQs : 0;
      const recall = avgAccuracy;
      const f1Score = precision + recall > 0 ? 2 * precision * recall / (precision + recall) : 0;
      let insight = "Keep practicing to improve your skills.";
      if (avgAccuracy >= 0.8) {
        insight = "Excellent performance! You are mastering the challenges at this level.";
      } else if (avgAccuracy >= 0.6) {
        insight = "Good progress! You are performing well in medium-level challenges.";
      } else if (avgAccuracy >= 0.4) {
        insight = "You should retry easier challenges before moving to hard mode.";
      } else if (totalAttempts === 0) {
        insight = "Start your first challenge to begin your learning journey!";
      } else {
        insight = "Your recent performance shows room for growth \u2014 keep going!";
      }
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage ?? null,
        bio: user.bio ?? null,
        role: user.role,
        totalPoints: user.totalPoints,
        currentLevel: user.currentLevel,
        rank: user.rank,
        skillLevel: user.skillLevel,
        completedChallenges: user.completedChallenges,
        createdAt: user.createdAt,
        lastSignedIn: user.lastSignedIn,
        stats: {
          totalAttempts,
          passedAttempts,
          failedAttempts: totalAttempts - passedAttempts,
          avgAccuracy,
          precision,
          f1Score,
          successRate: totalAttempts > 0 ? passedAttempts / totalAttempts * 100 : 0
        },
        recentAttempts: attempts.slice(0, 5),
        insight
      };
    }),
    // Update profile info (name, bio)
    update: protectedProcedure.input(
      z2.object({
        name: z2.string().min(1).max(100).optional(),
        bio: z2.string().max(300).nullable().optional(),
        profileImage: z2.string().max(500).nullable().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      await updateUserProfile(ctx.user.id, {
        name: input.name,
        bio: input.bio,
        profileImage: input.profileImage
      });
      return { success: true };
    }),
    // Change password
    changePassword: protectedProcedure.input(
      z2.object({
        currentPassword: z2.string().min(1),
        newPassword: z2.string().min(8).max(128)
      })
    ).mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.id);
      if (!user) throw new TRPCError3({ code: "NOT_FOUND" });
      if (!user.passwordHash)
        throw new TRPCError3({
          code: "BAD_REQUEST",
          message: "Password change is not available for OAuth accounts."
        });
      const bcrypt2 = await import("bcryptjs");
      const valid = await bcrypt2.compare(
        input.currentPassword,
        user.passwordHash
      );
      if (!valid)
        throw new TRPCError3({
          code: "UNAUTHORIZED",
          message: "Current password is incorrect."
        });
      const newHash = await bcrypt2.hash(input.newPassword, 12);
      await updateUserPassword(ctx.user.id, newHash);
      return { success: true };
    })
  }),
  // ===== FEEDBACK =====
  feedback: router({
    submit: protectedProcedure.input(
      z2.object({
        type: z2.enum(["bug", "suggestion", "question", "other"]),
        message: z2.string().min(10).max(2e3)
      })
    ).mutation(async ({ input, ctx }) => {
      const dbInstance = await getDb();
      if (!dbInstance) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { feedbacks: feedbacks2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      await dbInstance.insert(feedbacks2).values({
        userId: ctx.user.id,
        userName: ctx.user.name ?? void 0,
        userEmail: ctx.user.email ?? void 0,
        type: input.type,
        message: input.message,
        isRead: false
      });
      const { notifyOwner: notifyOwner2 } = await Promise.resolve().then(() => (init_notification(), notification_exports));
      await notifyOwner2({
        title: `New Feedback: ${input.type}`,
        content: `From user #${ctx.user.id}: ${input.message.slice(0, 200)}`
      });
      return { success: true };
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs3 from "fs";
import { nanoid } from "nanoid";
import path4 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path3 from "node:path";
import { defineConfig } from "vite";
var plugins = [react(), tailwindcss(), jsxLocPlugin()];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path3.resolve(import.meta.dirname, "client", "src"),
      "@shared": path3.resolve(import.meta.dirname, "shared"),
      "@assets": path3.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path3.resolve(import.meta.dirname),
  root: path3.resolve(import.meta.dirname, "client"),
  publicDir: path3.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path3.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        secure: false
      }
    },
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path4.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs3.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path4.resolve(import.meta.dirname, "../..", "dist", "public") : path4.resolve(import.meta.dirname, "public");
  if (!fs3.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path4.resolve(distPath, "index.html"));
  });
}

// server/pdf-export.ts
init_db();
import { Router } from "express";
import PDFDocument from "pdfkit";
var pdfRouter = Router();
async function requireAdmin(req, res, next) {
  try {
    const { sdk: sdk2 } = await Promise.resolve().then(() => (init_sdk(), sdk_exports));
    const user = await sdk2.authenticateRequest(req);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}
function drawLine(doc, y) {
  doc.moveTo(50, y).lineTo(545, y).strokeColor("#cccccc").lineWidth(0.5).stroke();
}
function drawHeader(doc, title, subtitle) {
  doc.rect(0, 0, 595, 80).fill("#0a0e1a");
  doc.fontSize(22).fillColor("#00F5FF").font("Helvetica-Bold").text("Adaptive Cyber Lab", 50, 20);
  doc.fontSize(12).fillColor("#8B5CF6").font("Helvetica").text(title, 50, 48);
  doc.fontSize(9).fillColor("#aaaaaa").text(subtitle, 50, 64);
  doc.fillColor("#000000");
}
function drawFooter(doc, pageNum) {
  const y = doc.page.height - 35;
  drawLine(doc, y);
  doc.fontSize(8).fillColor("#888888").text(`Adaptive Cyber Lab \u2014 Confidential Report`, 50, y + 8, { align: "left" }).text(`Page ${pageNum} | Generated: ${(/* @__PURE__ */ new Date()).toLocaleString()}`, 50, y + 8, { align: "right" });
}
pdfRouter.get("/full-report", requireAdmin, async (req, res) => {
  try {
    const stats = await getAdminStats();
    const leaderboard = await getLeaderboard(20);
    if (!stats) return res.status(500).json({ error: "Failed to fetch stats" });
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="cyberlab-full-report-${Date.now()}.pdf"`);
    doc.pipe(res);
    drawHeader(doc, "Full Admin Report", `Generated on ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`);
    let y = 100;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Platform Overview", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 15;
    const overviewData = [
      ["Total Users", String(stats.totalUsers)],
      ["Total Questions", String(stats.totalQuestions)],
      ["Total Attempts", String(stats.totalAttempts)],
      ["Categories", String(stats.categories.length)]
    ];
    overviewData.forEach(([label, value]) => {
      doc.fontSize(11).fillColor("#555555").font("Helvetica").text(label, 50, y);
      doc.fontSize(11).fillColor("#000000").font("Helvetica-Bold").text(value, 300, y);
      y += 22;
    });
    y += 20;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Categories", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 15;
    stats.categories.forEach((cat) => {
      doc.fontSize(11).fillColor("#333333").font("Helvetica").text(`\u2022 ${cat.name}`, 60, y);
      y += 20;
    });
    doc.addPage();
    drawHeader(doc, "Top Students Leaderboard", `Top ${leaderboard.length} students by points`);
    y = 100;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Leaderboard", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 10;
    doc.rect(50, y, 495, 22).fill("#0d1a2e");
    doc.fontSize(10).fillColor("#00F5FF").font("Helvetica-Bold").text("Rank", 60, y + 6).text("Name", 110, y + 6).text("Points", 320, y + 6).text("Level", 400, y + 6).text("Challenges", 460, y + 6);
    y += 22;
    leaderboard.forEach((student, i) => {
      const bg = i % 2 === 0 ? "#f9f9f9" : "#ffffff";
      doc.rect(50, y, 495, 20).fill(bg);
      doc.fontSize(10).fillColor("#333333").font("Helvetica").text(`#${i + 1}`, 60, y + 5).text(student.name || "Unknown", 110, y + 5, { width: 200, ellipsis: true }).text(String(student.totalPoints || 0), 320, y + 5).text(String(student.currentLevel || 1), 400, y + 5).text(String(student.completedChallenges || 0), 460, y + 5);
      y += 20;
      if (y > 750) {
        doc.addPage();
        drawHeader(doc, "Top Students (cont.)", "");
        y = 100;
      }
    });
    doc.addPage();
    drawHeader(doc, "All Registered Users", `Total: ${stats.totalUsers} users`);
    y = 100;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Users List", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 10;
    doc.rect(50, y, 495, 22).fill("#0d1a2e");
    doc.fontSize(9).fillColor("#00F5FF").font("Helvetica-Bold").text("ID", 55, y + 6).text("Name", 80, y + 6).text("Email", 220, y + 6).text("Role", 370, y + 6).text("Points", 420, y + 6).text("Level", 475, y + 6);
    y += 22;
    stats.allUsers.slice(0, 100).forEach((user, i) => {
      const bg = i % 2 === 0 ? "#f9f9f9" : "#ffffff";
      doc.rect(50, y, 495, 18).fill(bg);
      doc.fontSize(8).fillColor("#333333").font("Helvetica").text(String(user.id), 55, y + 4).text(user.name || "N/A", 80, y + 4, { width: 135, ellipsis: true }).text(user.email || "N/A", 220, y + 4, { width: 145, ellipsis: true }).text(user.role || "user", 370, y + 4).text(String(user.totalPoints || 0), 420, y + 4).text(String(user.currentLevel || 1), 475, y + 4);
      y += 18;
      if (y > 760) {
        doc.addPage();
        drawHeader(doc, "Users List (cont.)", "");
        y = 100;
      }
    });
    drawFooter(doc, doc.bufferedPageRange().count);
    doc.end();
  } catch (err) {
    console.error("PDF export error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});
pdfRouter.get("/students-report", requireAdmin, async (req, res) => {
  try {
    const stats = await getAdminStats();
    if (!stats) return res.status(500).json({ error: "Failed to fetch stats" });
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="students-report-${Date.now()}.pdf"`);
    doc.pipe(res);
    drawHeader(doc, "Students Report", `Total: ${stats.totalUsers} registered students`);
    let y = 100;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Students Performance Summary", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 10;
    doc.rect(50, y, 495, 22).fill("#0d1a2e");
    doc.fontSize(9).fillColor("#00F5FF").font("Helvetica-Bold").text("ID", 55, y + 6).text("Name", 80, y + 6).text("Email", 210, y + 6).text("Points", 360, y + 6).text("Level", 410, y + 6).text("Challenges", 450, y + 6).text("Role", 510, y + 6);
    y += 22;
    stats.allUsers.forEach((user, i) => {
      const bg = i % 2 === 0 ? "#f9f9f9" : "#ffffff";
      doc.rect(50, y, 495, 18).fill(bg);
      doc.fontSize(8).fillColor("#333333").font("Helvetica").text(String(user.id), 55, y + 4).text(user.name || "N/A", 80, y + 4, { width: 125, ellipsis: true }).text(user.email || "N/A", 210, y + 4, { width: 145, ellipsis: true }).text(String(user.totalPoints || 0), 360, y + 4).text(String(user.currentLevel || 1), 410, y + 4).text(String(user.completedChallenges || 0), 450, y + 4).text(user.role || "user", 510, y + 4);
      y += 18;
      if (y > 760) {
        doc.addPage();
        drawHeader(doc, "Students Report (cont.)", "");
        y = 100;
      }
    });
    drawFooter(doc, doc.bufferedPageRange().count);
    doc.end();
  } catch (err) {
    console.error("PDF export error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});
pdfRouter.get("/results-report", requireAdmin, async (req, res) => {
  try {
    const stats = await getAdminStats();
    if (!stats) return res.status(500).json({ error: "Failed to fetch stats" });
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="challenge-results-${Date.now()}.pdf"`);
    doc.pipe(res);
    drawHeader(doc, "Challenge Results Report", `Total Attempts: ${stats.totalAttempts}`);
    let y = 100;
    doc.fontSize(16).fillColor("#00F5FF").font("Helvetica-Bold").text("Recent Challenge Attempts", 50, y);
    y += 30;
    drawLine(doc, y);
    y += 10;
    doc.rect(50, y, 495, 22).fill("#0d1a2e");
    doc.fontSize(9).fillColor("#00F5FF").font("Helvetica-Bold").text("ID", 55, y + 6).text("User ID", 90, y + 6).text("Category", 145, y + 6).text("Level", 250, y + 6).text("Accuracy", 300, y + 6).text("Passed", 380, y + 6).text("Date", 430, y + 6);
    y += 22;
    const categoryNames = { 1: "SQL Injection", 2: "Network Security", 3: "Digital Forensics" };
    stats.recentAttempts.forEach((attempt, i) => {
      const bg = i % 2 === 0 ? "#f9f9f9" : "#ffffff";
      doc.rect(50, y, 495, 18).fill(bg);
      const accuracy = attempt.accuracy ? `${Math.round(attempt.accuracy * 100)}%` : "N/A";
      const date = attempt.completedAt ? new Date(attempt.completedAt).toLocaleDateString() : "N/A";
      const passed = attempt.passed ? "\u2713 Yes" : "\u2717 No";
      doc.fontSize(8).fillColor("#333333").font("Helvetica").text(String(attempt.id), 55, y + 4).text(String(attempt.userId), 90, y + 4).text(categoryNames[attempt.categoryId] || `Cat ${attempt.categoryId}`, 145, y + 4, { width: 100 }).text(String(attempt.level || 1), 250, y + 4).text(accuracy, 300, y + 4).text(passed, 380, y + 4).text(date, 430, y + 4);
      y += 18;
      if (y > 760) {
        doc.addPage();
        drawHeader(doc, "Challenge Results (cont.)", "");
        y = 100;
      }
    });
    drawFooter(doc, doc.bufferedPageRange().count);
    doc.end();
  } catch (err) {
    console.error("PDF export error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

// server/_core/index.ts
function isPortAvailable(port) {
  return new Promise((resolve2) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve2(true));
    });
    server.on("error", () => resolve2(false));
  });
}
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  registerLocalAuthRoutes(app);
  app.use("/api/pdf", pdfRouter);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "3000");
  const available = await isPortAvailable(port);
  if (!available) {
    console.error(
      `Port ${port} is already in use. Stop the other process or set PORT to a free value.`
    );
    process.exit(1);
  }
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
startServer().catch(console.error);
