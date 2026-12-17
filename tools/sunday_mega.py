#!/usr/bin/env python3
"""A6 Sunday FREE Mega Quiz builder (cron-ready, Sundays only by default).
Picks 50 mixed questions from that week's (Mon-Sun) daily quizzes in quizzes.json,
balanced across subjects, deduped by question text. Inserts
{id: sunday-mega-YYYY-MM-DD, n: "Sunday Mega Quiz — DD Mon", d: date, qs:[50]}
at top of quizzes.json and keeps only the last 4 Sunday Mega sets.
No student data is used (none is stored server-side); "wrong-prone" is
approximated honestly by subject balance across the week's sets.
Usage: sunday_mega.py [--quizzes quizzes.json] [--date YYYY-MM-DD] [--dry-run] [--force]
Without --force it refuses to run on a non-Sunday and refuses duplicates.
"""
import argparse, datetime, json, pathlib, random, sys
from collections import defaultdict

def build(quizzes, sunday):
    monday = sunday - datetime.timedelta(days=6)
    pool = []
    for s in quizzes:
        sid = s.get("id", "")
        if sid.startswith("daily-"):
            try:
                d = datetime.date.fromisoformat(sid[6:16])
            except ValueError:
                continue
            if monday <= d <= sunday:
                pool.extend(s.get("qs", []))
    seen, by_subj = set(), defaultdict(list)
    for q in pool:
        k = (q.get("q") or "").strip().lower()[:180]
        if k and k not in seen and len(q.get("o", [])) == 4:
            seen.add(k); by_subj[q.get("t") or "General"].append(q)
    rng = random.Random(sunday.isoformat())
    for v in by_subj.values(): rng.shuffle(v)
    picked, subjects = [], sorted(by_subj)
    while len(picked) < 50 and any(by_subj.values()):
        for t in subjects:
            if by_subj[t] and len(picked) < 50:
                picked.append(by_subj[t].pop())
    return picked

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quizzes", default="quizzes.json")
    ap.add_argument("--date", default=None)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="allow non-Sunday (testing only)")
    a = ap.parse_args()
    day = datetime.date.fromisoformat(a.date) if a.date else datetime.date.today()
    if day.weekday() != 6 and not a.force:
        print(f"SKIP: {day} is not a Sunday"); return 0
    p = pathlib.Path(a.quizzes)
    quizzes = json.loads(p.read_text())
    sid = f"sunday-mega-{day.isoformat()}"
    if any(s.get("id") == sid for s in quizzes):
        print(f"SKIP: {sid} already exists"); return 0
    qs = build(quizzes, day)
    if len(qs) < 50:
        print(f"ERROR: only {len(qs)} questions available that week, need 50"); return 1
    entry = {"id": sid, "n": f"Sunday Mega Quiz — {day.strftime('%d %b')}",
             "d": day.isoformat(), "qs": qs}
    if a.dry_run:
        from collections import Counter
        print(f"DRY-RUN {entry['n']}: {len(qs)} Qs", dict(Counter(q.get('t') for q in qs)))
        return 0
    rest = [s for s in quizzes if not s.get("id", "").startswith("sunday-mega-")]
    old = [s for s in quizzes if s.get("id", "").startswith("sunday-mega-")]
    out = [entry] + rest[:0] + old[:3] + rest  # mega first, keep last 4 Sundays total
    # keep daily newest-3-days rule to the daily builder; only cap Sundays here
    p.write_text(json.dumps(out, ensure_ascii=False))
    print(f"OK {entry['n']}: 50 Qs inserted, Sundays kept={1+len(old[:3])}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
