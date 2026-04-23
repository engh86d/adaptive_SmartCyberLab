# CyberLab Project TODO

## Database & Backend

- [x] Database schema (users, categories, questions, test_results, challenge_attempts, predictions, level_progression)
- [x] Seed database with 1,440 questions from Excel data
- [x] Seed categories (SQL Injection, Network Security, Digital Forensics)
- [x] Backend API routes (tRPC procedures)
- [x] ML prediction endpoint using XGBoost 17 features
- [x] Admin procedures (manage questions, users, analytics)

## Frontend - Homepage

- [x] Stunning homepage with dark gradient (#0B1F3A to #6B1FB5)
- [x] Hero section with "Master Cybersecurity Through Adaptive Learning"
- [x] AI hologram head illustration with cyan glow (#00F5FF)
- [x] Feature cards with neon cyan borders
- [x] Dashboard preview panel (progress ring, chart, leaderboard)
- [x] Footer with 4-column layout and cyan separator
- [x] Particle effects and wave mesh background

## Frontend - Auth & Navigation

- [x] Login page with cybersecurity theme
- [x] Registration page
- [x] Role-based access (student/admin)
- [x] Navigation system

## Frontend - Student Flow

- [x] Category selection page (3 categories with icons)
- [x] Smart Placement Test (5 questions, timer, scoring)
- [x] Level recommendation display with manual override
- [x] Main Challenge page (10 questions, timer, hints)
- [x] Achievement/motivation message after challenge
- [x] Next level / retry options

## Frontend - Student Dashboard

- [x] Current level display
- [x] Completed challenges count
- [x] Success rate metrics
- [x] Progress charts (line chart)
- [x] Strengths/weaknesses analysis
- [x] Leaderboard ranking

## Frontend - Admin Dashboard

- [x] Question management (add/edit/delete)
- [x] Student analytics view
- [x] CSV upload for questions
- [x] Performance reports

## ML Integration

- [x] XGBoost model with 17 features
- [x] Prediction API endpoint
- [x] Adaptive difficulty recommendation (Easier/Same/Harder)

## Documentation (Post-Build)

- [x] WEEK_1_DOCUMENTATION.md
- [x] WEEK_2_DOCUMENTATION.md
- [x] WEEK_3_DOCUMENTATION.md
- [x] WEEK_4_DOCUMENTATION.md
- [x] TASK_DISTRIBUTION_3_STUDENTS.md
- [x] COMPREHENSIVE_FEATURES_GUIDE.md

## Testing

- [x] Backend API tests (18 tests passing)
- [x] ML prediction tests
- [x] Fix 1,040 questions with generic "Option A/B/C/D" text - generate real options

## Interactive Attack Map

- [x] CyberMap.tsx component with D3.js 3D globe
- [x] Attack Map shows on Network Security challenge page only
- [x] Statistics panel (Hackers Online, Nodes Attacked, Top Sources, Top Targets)
- [x] Timeline selector (10min, 1hr, 12hr, 1day)
- [x] Animated attack lines with pulsing nodes
- [x] Legend and responsive design
- [x] Backend visualizationData for Network Security challenge

## Delivery

- [x] Create comprehensive README with VS Code setup instructions
- [x] Create seed-database script for local MySQL setup
- [x] Package complete project as ZIP archive for VS Code deployment

## Homepage Redesign

- [x] Apply new homepage design from uploaded file (navigation + hero + challenges + features + attack map + CTA + footer)
- [x] Add CSS classes needed (gradient-text, cyber-grid, hover-glow, glow-cyan, glow-pink)
- [x] Verify the new homepage works correctly with existing routes
- [x] Change site name from "CyberLab" to "Adaptive Cyber Lab" in Home.tsx nav
- [x] Add nav links for About Us and Contact in Home.tsx
- [x] Create AboutUs.tsx page (adapted to match existing design style)
- [x] Create Contact.tsx page (adapted to match existing design style)
- [x] Update App.tsx with new routes for /about and /contact
- [x] Add gradient-text and cyber-grid CSS classes if missing

## Hero Section Update

- [x] Change hero to centered "Adaptive Cyber Lab" large bold gradient title with subtitle below

## Hero Font & Logo Update

- [x] Change hero title font from Orbitron to Exo 2 (modern tech font)
- [x] Add cybersecurity-themed logo/icon above the hero title (shield + lock + binary)

## Logo Animation & Dynamic Stats

- [x] Add animation effect to hero logo (slow pulse/glow)
- [x] Create backend procedure to fetch dynamic stats (total tests, challenges, badges, achievements)
- [x] Update hero stats section to pull data from database dynamically

## Full Homepage Redesign (matching reference image)

- [x] Generate cyber brain/network illustration for hero right side
- [x] Redesign hero: left-aligned text + right-side illustration + gradient bg (dark to purple)
- [x] Add 3 feature cards section (Adaptive Difficulty, Real-World Scenarios, AI-Powered Recommendations)
- [x] Add Learning Dashboard preview section
- [x] Update footer with Company, Resources, Contact columns
- [x] Update nav logo to match reference style (icon + "Adaptive Cyber Lab" two-line)

## Student Data & Docker Support

- [x] Seed 1000 students from Users_Data into database
- [x] Seed 19821 test results from Test_Results into database
- [x] Create Dockerfile for the project
- [x] Create docker-compose.yml with MySQL + app services
- [x] Create Mac-specific VS Code setup guide
- [x] Package complete ZIP with all code, data, and docs

## Video Integration

- [x] Upload Networksecurity.mp4 to S3
- [x] Upload Forensicsecurity.mp4 to S3
- [x] Embed Network Security video in challenge page
- [x] Embed Digital Forensics video in challenge page

## Bug Fixes (Recent)

- [x] Fix nav logo not showing on homepage
- [x] Fix nav logo size (too small/invisible)
- [x] Fix hero brain image not showing on right side

## PDF Export Feature

- [x] Install PDF library (pdfkit or jspdf) on backend
- [x] Create backend PDF export endpoint for admin reports
- [x] Add PDF export buttons to Admin Dashboard UI
- [x] Support exporting: overall stats, students list, challenge results, leaderboard

## Dark/Light Mode

- [x] Add Dark/Light Mode toggle button to Navigation Bar
- [x] Save theme preference to localStorage
- [x] Apply theme to all pages

## Homepage Polish & Final ZIP

- [x] Fix TypeScript errors (pdf-export.ts)
- [x] Polish homepage: improve hero, nav, cards, footer to best quality
- [x] Add Dark/Light mode toggle to Nav
- [x] Add PDF export buttons to Admin Dashboard
- [x] Package final complete ZIP

## Loading Animations & UX Improvements

- [x] Add skeleton loading components for dashboard cards
- [x] Add staggered fade-in animations when data loads in Student Dashboard
- [x] Add animated number counters for stats in Student Dashboard
- [x] Add skeleton loaders for Admin Dashboard overview/questions/students tabs
- [x] Add smooth tab transition animations in Admin Dashboard
- [x] Add CSS keyframe animations (fadeInUp, shimmer, stagger) to index.css
- [x] Add progress bar animation for category progress in Student Dashboard

## Verification & QA

- [x] Verify login page works correctly
- [x] Verify register page works correctly
- [x] Verify challenges page works correctly
- [x] Verify Docker configuration is correct

## Local Authentication System

- [x] Add password hashing (bcrypt) to backend
- [x] Create local register endpoint (name, email, password)
- [x] Create local login endpoint (email, password)
- [x] Update session/cookie management for local auth
- [x] Create Login page (frontend)
- [x] Create Register page (frontend)
- [x] Update App.tsx routes for /login and /register
- [x] Replace all getLoginUrl() references with /login route
- [x] Update useAuth hook to work with local auth
- [x] Add password field to users table in schema
- [x] Update docker-compose.yml to remove OAuth env vars
- [x] Test full auth flow (register → login → dashboard → logout)

## ML Pipeline - Academic Requirements

- [x] Generate training_data.csv (with 17 features + label)
- [x] Generate unseen_data.csv (separate dataset for validation)
- [x] Create Python ML pipeline script (Random Forest)
- [x] Train model on training_data.csv and save .pkl file
- [x] Calculate train accuracy and test accuracy
- [x] Compare train vs test accuracy (overfitting check)
- [x] Generate confusion matrix image
- [x] Generate classification report
- [x] Test model on unseen_data.csv and measure unseen accuracy
- [x] Add comprehensive CSV export endpoint (all attempts + 17 features + predictions)
- [x] Add CSV export button in Admin Dashboard for full data export
- [x] Integrate real Random Forest model into Node.js backend
- [x] Create model evaluation results page/report

## ML Evaluation Page & Final ZIP

- [x] Add ML Evaluation tab to Admin Dashboard
- [x] Display Train/Test/Unseen accuracy comparison chart
- [x] Display Confusion Matrix heatmap
- [x] Display Feature Importances bar chart
- [x] Display model metadata (n_trees, n_classes, CV score)
- [x] Update final ZIP with all latest files

## Bug Fixes

- [x] Fix login/register error when running locally (added Vite proxy for /api → localhost:3000)
- [x] Fix homepage student count flickering between 1002 and 0 (wait for data before animating)

## XGBoost Migration

- [ ] Install xgboost Python library
- [ ] Train XGBoost model on real placement test data
- [ ] Compare XGBoost vs Random Forest accuracy
- [ ] Export XGBoost model to JSON for Node.js
- [ ] Update ml-predict.ts to use XGBoost model
- [ ] Update all UI text references from "Random Forest" to "XGBoost"
- [ ] Update AdminDashboard ML Evaluation tab with XGBoost results

## ML Report & XGBoost Improvement

- [ ] Improve XGBoost with SMOTE + scale_pos_weight for class imbalance
- [ ] Final comparison: XGBoost vs Random Forest
- [ ] Create Word document for professor with full ML explanation

## Hint System Fix

- [x] Enforce max 3 hints per challenge in Challenge.tsx
- [x] Disable hint button after 3 uses with visual indicator
- [x] Show hints remaining counter (e.g. "Hints: 2/3 used")

## Improvements - Round 2

- [x] Add hint column to questions table in DB schema
- [x] Populate hints for all challenge questions (1,428 LLM-generated + 12 smart fallback)
- [x] Update Challenge.tsx to display real hint text from DB
- [x] Create admin-seed.mjs script to auto-create admin account on first Docker run
- [x] Update docker-compose.yml with admin env vars and startup script
- [x] Update final ZIP archive (v5) with all latest changes

## ML Auto-Retraining System

- [x] Add retraining_jobs table to DB schema (status, progress, trigger, accuracy metrics)
- [x] Create Python retraining script (ml/retrain_model.py) that reads live DB data
- [x] Add tRPC procedures: triggerRetrain, retrainStatus, retrainHistory
- [x] Auto-trigger: retrain when new_attempts >= 100 since last training
- [x] Add retraining progress bar (0-100%) in Admin Dashboard ML tab
- [x] Show last retrained date, new samples counter, history table
- [x] Retrained model saved to random_forest_model.pkl + evaluation_results.json

## Improvements - Round 3

- [x] Fix "XGBoost AI" → "Random Forest AI" text in Home.tsx homepage description
- [x] Enlarge subtitle font in hero section (text-3xl md:text-4xl)
- [x] Enlarge fonts in challenge cards (text-xl/text-base)
- [x] Design and add custom images for each challenge card (SQL Injection, Network Security, Digital Forensics)
- [x] Make challenge card images fill full card as large background (420px full-card with overlay)
- [x] Add hint preview/edit field in Admin question editor (with live preview)
- [x] Send auto notification to admin when ML retraining completes (with accuracy comparison)
- [x] Update Adaptive_CyberLab_ML_Report.docx: clarify synthetic data + update feature count to 19

## Improvements - Round 4

- [x] Enlarge header badge text (AI-Powered Adaptive Learning Platform) text-xs→text-sm
- [x] Enlarge hero description paragraph text text-lg→text-xl
- [x] Enlarge feature cards title and description text (text-lg→text-xl, text-sm→text-base)
- [x] Enlarge How It Works section step descriptions (text-xs→text-sm, text-base→text-lg)
- [x] Enlarge section subtitles throughout homepage (text-sm→text-base)
- [x] Update Categories page to use full-card 460px image design with overlay
- [x] Build final comprehensive ZIP archive v6 (2.0MB)

## Improvements - Round 5 (Readability)

- [x] Hero heading: mobile text-[2.4rem], tablet text-[3.2rem], desktop text-[3.8rem], font-extrabold
- [x] Description paragraphs: text-[1.05rem], leading-[1.7] applied to all section descriptions
- [x] Section titles: text-[2.2rem] font-bold applied to all 5 section headings
- [x] Small labels (Join 1000+ students badge): text-[0.95rem]
- [x] How It Works step descriptions: text-[0.95rem] leading-[1.7]
- [x] CTA section heading: text-[2.2rem] md:text-[2.5rem]

## Improvements - Round 6 (Placement Test Progress Bar)

- [x] Add enhanced progress bar to Placement Test (step dots + Question X of 5 + % complete)
- [ ] Build final comprehensive ZIP archive v8
