"""
seed_questions.py
=================
Reads 1_Tests_Dataset.xlsx and inserts all 1440 real questions
into the local MySQL database used by CyberLab.

Requirements:
    pip install pandas openpyxl mysql-connector-python

Usage:
    python3 seed_questions.py

Make sure your .env file has DATABASE_URL set, OR edit the DB_* constants below.
"""

import re
import sys
import pandas as pd

# ─── DB CONFIG ────────────────────────────────────────────────────────────────
# Option 1: read from .env file automatically
# Option 2: hard-code here if you prefer
DB_HOST = "localhost"
DB_PORT = 3306
DB_USER = "root"
DB_PASS = "root123"
DB_NAME = "cyberlab"

# Path to the Excel file (put it in the same folder as this script)
EXCEL_FILE = "1_Tests_Dataset.xlsx"

# Challenge ID → Category ID mapping
# Challenge 1 = SQL Injection (cat 1)
# Challenge 2 = Network Security (cat 2)
# Challenge 3 = Digital Forensics (cat 3)
CHALLENGE_TO_CATEGORY = {1: 1, 2: 2, 3: 3}

# ─── PARSE OPTIONS ────────────────────────────────────────────────────────────
def parse_options(raw: str):
    """
    The Excel stores all 4 options in one cell like:
      "Option text A | B) Option text B | C) Option text C | D) Option text D"
    Returns (optA, optB, optC, optD) as clean strings.
    """
    if not isinstance(raw, str):
        return ("", "", "", "")

    # Split on pipe character
    parts = [p.strip() for p in raw.split("|")]

    def clean(text: str) -> str:
        # Remove leading "A) ", "B) ", etc.
        return re.sub(r"^[A-D]\)\s*", "", text).strip()

    # Pad to 4 parts if needed
    while len(parts) < 4:
        parts.append("")

    return (clean(parts[0]), clean(parts[1]), clean(parts[2]), clean(parts[3]))


def parse_options_from_row(row):
    """
    Support two dataset formats:
    1) All options packed in "Options A" separated by '|'
    2) Split columns: Options A, Options B, Options C, Options D
    """
    raw_a = row.get("Options A")
    raw_b = row.get("Options B")
    raw_c = row.get("Options C")
    raw_d = row.get("Options D")

    def norm(v):
        if pd.isna(v):
            return ""
        return str(v).strip()

    # Packed form in one column
    if isinstance(raw_a, str) and "|" in raw_a:
        return parse_options(raw_a)

    # Split columns form
    return (norm(raw_a), norm(raw_b), norm(raw_c), norm(raw_d))


def build_hint(title: str, question: str, challenge_id: int, level: int) -> str:
    domain = {
        1: "Focus on how untrusted input affects SQL query behavior.",
        2: "Focus on traffic patterns, layered controls, and detection signals.",
        3: "Focus on evidence integrity, traceability, and forensic methodology.",
    }.get(challenge_id, "Focus on the core security principle in the scenario.")

    level_tip = {
        1: "Start by eliminating choices that are clearly unsafe or unrelated.",
        2: "Compare options by effectiveness and operational impact.",
        3: "Prefer the option with defensible process, validation, and risk reduction.",
    }.get(level, "Compare options using risk and control strength.")

    title_part = f"Topic: {title}." if title else ""
    return f"{title_part} {domain} {level_tip}".strip()


# ─── MAIN ─────────────────────────────────────────────────────────────────────
def main():
    # Try to auto-detect DB_URL from .env
    db_host, db_port, db_user, db_pass, db_name = DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME
    try:
        with open(".env") as f:
            for line in f:
                line = line.strip()
                if line.startswith("DATABASE_URL="):
                    url = line.split("=", 1)[1].strip().strip('"').strip("'")
                    # mysql://user:pass@host:port/dbname
                    m = re.match(r"mysql://([^:]+):([^@]+)@([^:/]+):?(\d+)?/(.+)", url)
                    if m:
                        db_user  = m.group(1)
                        db_pass  = m.group(2)
                        db_host  = m.group(3)
                        db_port  = int(m.group(4)) if m.group(4) else 3306
                        db_name  = m.group(5).split("?")[0]
                        print(f"[INFO] Using DATABASE_URL from .env → {db_host}:{db_port}/{db_name}")
    except FileNotFoundError:
        print("[INFO] No .env found, using hard-coded DB config.")

    try:
        import mysql.connector
    except ImportError:
        print("[ERROR] mysql-connector-python not installed.")
        print("        Run: pip install mysql-connector-python")
        sys.exit(1)

    print(f"[INFO] Connecting to MySQL at {db_host}:{db_port}/{db_name} ...")
    conn = mysql.connector.connect(
        host=db_host, port=db_port,
        user=db_user, password=db_pass,
        database=db_name, charset="utf8mb4"
    )
    cursor = conn.cursor()

    # Read Excel
    print(f"[INFO] Reading {EXCEL_FILE} ...")
    df = pd.read_excel(EXCEL_FILE)
    print(f"[INFO] Found {len(df)} rows.")

    # Clear existing questions (optional — comment out if you want to keep old data)
    print("[INFO] Clearing existing questions table ...")
    cursor.execute("DELETE FROM questions")
    conn.commit()

    INSERT_SQL = """
        INSERT INTO questions
          (externalId, categoryId, challengeId, level, title, question,
                     optionA, optionB, optionC, optionD, hint,
           correctAnswer, points, difficulty)
        VALUES
                    (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """

    inserted = 0
    skipped  = 0

    for idx, row in df.iterrows():
        try:
            external_id   = int(row["ID"])
            challenge_id  = int(row["Challenge ID"])
            level         = int(row["Level"])
            title         = str(row["Title"]).strip()
            question_text = str(row["Question"]).strip()
            correct       = str(row["Correct Answer"]).strip().upper()
            points        = int(row["Points"]) if pd.notna(row["Points"]) else 10
            difficulty    = int(row["Difficulty"]) if pd.notna(row["Difficulty"]) else 30
            category_id   = CHALLENGE_TO_CATEGORY.get(challenge_id, challenge_id)

            opt_a, opt_b, opt_c, opt_d = parse_options_from_row(row)

            # Skip placeholder/template rows present in partial datasets
            question_l = question_text.lower()
            is_placeholder_q = bool(re.match(r"^question\s+\d+\s+for\s+", question_l))
            is_level_template_q = bool(
                re.match(
                    r"^(sql injection|network security|digital forensics)\s+level\s+\d+\s+question\s+\d+$",
                    question_l,
                )
            )
            is_placeholder_opts = (
                opt_a.strip().lower() == "option a"
                and opt_b.strip().lower() == "option b"
                and opt_c.strip().lower() == "option c"
                and opt_d.strip().lower() == "option d"
            )

            # Skip rows with missing critical data
            if (
                not question_text
                or not opt_a
                or not opt_b
                or not opt_c
                or not opt_d
                or correct not in ("A", "B", "C", "D")
                or is_placeholder_q
                or is_level_template_q
                or is_placeholder_opts
            ):
                skipped += 1
                continue

            cursor.execute(INSERT_SQL, (
                external_id, category_id, challenge_id, level,
                title, question_text,
                opt_a, opt_b, opt_c, opt_d,
                build_hint(title, question_text, challenge_id, level),
                correct, points, difficulty
            ))
            inserted += 1

            if inserted % 100 == 0:
                conn.commit()
                print(f"  ... inserted {inserted} rows so far")

        except Exception as e:
            print(f"[WARN] Row {idx} skipped due to error: {e}")
            skipped += 1

    conn.commit()
    cursor.close()
    conn.close()

    print(f"\n[DONE] Inserted: {inserted} questions | Skipped: {skipped}")
    print("You can now refresh the website — all real questions will appear.")


if __name__ == "__main__":
    main()
