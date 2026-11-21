import sqlite3

con = sqlite3.connect('simulab.db')
cur = con.cursor()

tables = ['topic_progress', 'quiz_attempts', 'learning_activities', 'learning_sessions']
counts = {}

for t in tables:
    cur.execute(f"SELECT COUNT(*) FROM {t}")
    counts[t] = cur.fetchone()[0]

total = sum(counts.values())

print("Actual SQLite Record Counts in simulab.db:")
for t, c in counts.items():
    print(f"  - {t}: {c}")
print(f"  Total: {total}")

con.close()

