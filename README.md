# 🛡️ Adaptive Smart CyberLab

An intelligent, adaptive cybersecurity training platform that uses **XGBoost Machine Learning** to personalize learning paths for students. Built as a graduation project.

---

## 📋 Project Overview

| Feature               | Details                                               |
| --------------------- | ----------------------------------------------------- |
| **Categories**        | SQL Injection, Network Security, Digital Forensics    |
| **Questions**         | 1,440 real cybersecurity questions (480 per category) |
| **Difficulty Levels** | Easy, Medium, Hard (160 questions each per category)  |
| **ML Engine**         | XGBoost with 17 features for adaptive difficulty      |
| **Attack Map**        | 3D Interactive Globe (D3.js) - Network Security only  |
| **Authentication**    | OAuth with role-based access (Student/Admin)          |

---

## 🛠️ Tech Stack

| Layer             | Technology                                     |
| ----------------- | ---------------------------------------------- |
| **Frontend**      | React 19 + TypeScript + Vite + Tailwind CSS 4  |
| **Backend**       | Node.js + Express + tRPC                       |
| **Database**      | MySQL (compatible with TiDB, PlanetScale)      |
| **ML Engine**     | XGBoost-equivalent prediction (17 features)    |
| **Visualization** | D3.js (3D Attack Map Globe), Recharts (Charts) |
| **UI Components** | shadcn/ui + Radix UI + Lucide Icons            |
| **Animation**     | Framer Motion                                  |

---

## 🚀 Setup Instructions (VS Code)

### Prerequisites

Make sure you have the following installed on your computer:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **pnpm** (package manager) - Install with: `npm install -g pnpm`
3. **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
4. **VS Code** - [Download](https://code.visualstudio.com/)

### Step 1: Extract the Project

```bash
# Extract the ZIP file
unzip adaptive-cyber-lab-complete.zip -d adaptive-cyber-lab
cd adaptive-cyber-lab
```

### Step 2: Install Dependencies

```bash
pnpm install
```

### Step 3: Setup MySQL Database

1. Open MySQL and create a new database:

```sql
CREATE DATABASE cyberlab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cyberlab_user'@'localhost' IDENTIFIED BY 'your_password_here';
GRANT ALL PRIVILEGES ON cyberlab.* TO 'cyberlab_user'@'localhost';
FLUSH PRIVILEGES;
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=mysql://cyberlab_user:your_password_here@localhost:3306/cyberlab

# Authentication (for local development, use these defaults)
JWT_SECRET=your-secret-key-change-in-production-12345
VITE_APP_ID=local-dev
OAUTH_SERVER_URL=http://localhost:3000
VITE_OAUTH_PORTAL_URL=http://localhost:3000/login
OWNER_OPEN_ID=admin-user-id
OWNER_NAME=Admin

# Optional (leave empty for local dev)
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
VITE_FRONTEND_FORGE_API_KEY=
VITE_FRONTEND_FORGE_API_URL=
VITE_ANALYTICS_ENDPOINT=
VITE_ANALYTICS_WEBSITE_ID=
VITE_APP_TITLE=Adaptive Smart CyberLab
VITE_APP_LOGO=

# Email (optional, required for real inbox delivery)
# Gmail requires App Password (with 2-Step Verification enabled)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=Adaptive Cyber Lab <no-reply@cyberlab.com>
```

### Step 5: Run Database Migrations

```bash
# Push the schema to your database
pnpm db:push
```

### Step 6: Seed the Database

```bash
# Seed categories and all 1,440 questions
node --loader tsx seed-database.mjs
```

Or manually seed categories via MySQL:

```sql
INSERT INTO categories (name, description, icon, color, totalQuestions) VALUES
('SQL Injection', 'Learn to identify and prevent SQL injection attacks', 'Database', '#00F5FF', 480),
('Network Security', 'Master network defense and attack detection', 'Shield', '#8B5CF6', 480),
('Digital Forensics', 'Investigate digital evidence and cyber incidents', 'Search', '#F59E0B', 480);
```

### Step 7: Start the Development Server

```bash
pnpm dev
```

The app will be available at: **<http://localhost:3000>**

### Docker Port Note

If you run the Docker app container, it now binds to **<http://localhost:3002>** by default so it does not block local development on port `3000`.

To change that mapping, set `APP_HOST_PORT` before starting Docker Compose.

---

## 📁 Project Structure

```text
adaptive-cyber-lab/
├── client/                    # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx              # Landing page (dark gradient + AI hologram)
│   │   │   ├── Categories.tsx        # Category selection (3 domains)
│   │   │   ├── PlacementTest.tsx     # Smart placement test (5 questions)
│   │   │   ├── Challenge.tsx         # Main challenge (10 questions + timer)
│   │   │   ├── ChallengeResult.tsx   # Results + ML recommendation
│   │   │   ├── StudentDashboard.tsx  # Student analytics dashboard
│   │   │   └── AdminDashboard.tsx    # Admin management panel
│   │   ├── components/
│   │   │   ├── CyberMap.tsx          # 3D Attack Map (D3.js globe)
│   │   │   └── ui/                   # shadcn/ui components
│   │   ├── App.tsx                   # Routes & layout
│   │   └── index.css                 # Global styles & theme
│   └── index.html
├── server/                    # Backend (Express + tRPC)
│   ├── routers.ts                    # All API endpoints
│   ├── db.ts                         # Database queries
│   ├── ml-predict.ts                 # XGBoost ML prediction engine
│   ├── cyberlab.test.ts              # Unit tests (18 tests)
│   └── _core/                        # Framework internals
├── drizzle/                   # Database
│   ├── schema.ts                     # Table definitions
│   └── *.sql                         # Migration files
├── seed_data.json             # 1,440 questions data
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🎮 User Flow

```text
Homepage → Login → Category Selection → Placement Test (5 questions)
    → Score-based Recommendation:
        < 40%  → Easy Level
        40-70% → Medium Level
        > 70%  → Hard Level
    → Main Challenge (10 questions with timer & hints)
    → Results + ML Prediction (Easier/Same/Harder)
    → Next Challenge or Dashboard
```

---

## 🤖 ML Prediction System (XGBoost)

The system uses **17 features** to predict the optimal next difficulty level:

| #   | Feature               | Importance |
| --- | --------------------- | ---------- |
| 1   | `accuracy`            | 34.44%     |
| 2   | `consistency_score`   | 58.93%     |
| 3   | `time_efficiency`     | 3.79%      |
| 4   | `hint_dependency`     | ~3%        |
| 5   | `score`               | Supporting |
| 6   | `correct_count`       | Supporting |
| 7   | `avg_time_per_q`      | Supporting |
| 8   | `total_time`          | Supporting |
| 9   | `time_variance`       | Supporting |
| 10  | `total_hints`         | Supporting |
| 11  | `avg_hints_per_q`     | Supporting |
| 12  | `hints_variance`      | Supporting |
| 13  | `current_difficulty`  | Supporting |
| 14  | `category_encoded`    | Supporting |
| 15  | `previous_difficulty` | Supporting |
| 16  | `attempts_count`      | Supporting |
| 17  | `avg_previous_score`  | Supporting |

**Prediction Output:** Easier (decrease level), Same (maintain), or Harder (increase level)

---

## 🗺️ Attack Map Feature

The **3D Interactive Attack Map** appears exclusively during Network Security challenges:

- Real-time simulated cyberattack visualization on a 3D globe
- Animated attack lines between source and target countries
- Statistics panel: Hackers Online, Nodes Attacked, Top Sources, Top Targets
- Timeline selector: 10min, 1hr, 12hr, 1day
- Built with D3.js and TopoJSON

---

## 🧪 Running Tests

```bash
# Run all 18 tests
pnpm test
```

Tests cover:

- ML prediction engine (feature calculation, predictions)
- Database operations (CRUD)
- API endpoints (categories, questions, challenges)
- Authentication flow

---

## 👩‍💻 Admin Access

To make a user an admin, update their role in the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Admin features:

- Question management (add, edit, delete)
- Student analytics and performance reports
- CSV upload for bulk question import
- User role management

---

## 🎨 Design Specifications

| Element                 | Value                                            |
| ----------------------- | ------------------------------------------------ |
| **Background Gradient** | #0B1F3A → #6B1FB5                                |
| **Primary Accent**      | #00F5FF (Cyan)                                   |
| **Secondary Accent**    | #8B5CF6 (Purple)                                 |
| **Hero Title**          | "Master Cybersecurity Through Adaptive Learning" |
| **Theme**               | Dark cybersecurity theme                         |
| **Font**                | Inter (Google Fonts)                             |

---

## 📊 Database Schema

| Table                | Description               | Records |
| -------------------- | ------------------------- | ------- |
| `users`              | Student/admin accounts    | Dynamic |
| `categories`         | 3 cybersecurity domains   | 3       |
| `questions`          | Cybersecurity questions   | 1,440   |
| `placement_results`  | Placement test scores     | Dynamic |
| `challenge_attempts` | Challenge session records | Dynamic |
| `question_responses` | Individual answer records | Dynamic |
| `predictions`        | ML prediction history     | Dynamic |
| `level_progression`  | Level change tracking     | Dynamic |

---

## 📝 Available Scripts

| Command        | Description               |
| -------------- | ------------------------- |
| `pnpm dev`     | Start development server  |
| `pnpm build`   | Build for production      |
| `pnpm start`   | Start production server   |
| `pnpm test`    | Run all tests             |
| `pnpm db:push` | Push database migrations  |
| `pnpm check`   | TypeScript type checking  |
| `pnpm format`  | Format code with Prettier |

---

## 🎓 Graduation Project Information

- **Project Name:** Adaptive Smart CyberLab
- **Type:** Senior/Graduation Project
- **Domain:** Cybersecurity Education + Machine Learning
- **Team Size:** 3 students
- **Duration:** 4 weeks development

---

## 📄 License

MIT License - Built for educational purposes.
