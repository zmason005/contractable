#!/usr/bin/env python3
"""
Imports print-only words from new-print-words.txt.

One word per line. Each word is translated to Grade 2 UEB with liblouis, then
checked by scripts/import-words.js (the same checks new-words.txt gets).
Rejected lines are written back to new-print-words.txt with "# reason".
On a retry, the old braille and reason are ignored, so only fix the word.
"""
import os
import re
import subprocess
import tempfile
from pathlib import Path

import louis

ROOT = Path(__file__).resolve().parent.parent
WORDS_PATH = ROOT / "new-print-words.txt"
TABLES = ["unicode.dis", "en-ueb-g2.ctb"]

BRAILLE_RE = re.compile(r"[⠀-⣿]+")

# Checks made before translation: (warning, test that means "reject").
RULES = [
    ("malformed line", lambda tokens: len(tokens) != 1),
    ("letters only", lambda tokens: not re.fullmatch(r"[A-Za-z]+", tokens[0])),
]


def read_tokens(line):
    """Words on a line, minus any old "# reason" and braille from a past run."""
    tokens = line.split("#", 1)[0].split()
    if len(tokens) > 1 and BRAILLE_RE.fullmatch(tokens[-1]):
        tokens.pop()
    return tokens


def translate(word):
    braille = louis.translateString(TABLES, word)
    if not BRAILLE_RE.fullmatch(braille):
        # A setup problem, not a bad word: stop before touching any file.
        raise SystemExit(f"liblouis did not return Unicode braille for {word!r}: {braille!r}")
    return braille


def main():
    if not WORDS_PATH.exists():
        print("No new-print-words.txt found; nothing to do.")
        return

    pairs, rejected = [], []
    for line in WORDS_PATH.read_text(encoding="utf-8-sig").splitlines():
        tokens = read_tokens(line)
        if not tokens:
            continue
        reason = next((name for name, fails in RULES if fails(tokens)), None)
        if reason:
            rejected.append(f"{' '.join(tokens)}  # {reason}")
            continue
        word = tokens[0].lower()
        pairs.append(f"{word} {translate(word)}")

    with tempfile.TemporaryDirectory() as tmp:
        batch = Path(tmp) / "batch.txt"
        batch.write_text("".join(f"{p}\n" for p in pairs), encoding="utf-8")
        subprocess.run(
            ["node", str(ROOT / "scripts" / "import-words.js")],
            env={**os.environ, "WORDS_FILE": str(batch)},
            check=True,
        )
        # The importer leaves only its own rejected lines in the batch file.
        rejected += batch.read_text(encoding="utf-8").splitlines()

    WORDS_PATH.write_text("".join(f"{r}\n" for r in rejected), encoding="utf-8")
    print(f"Total rejected: {len(rejected)}")
    for r in rejected:
        print(f"  {r}")

    # Overrides the importer's count so it includes the rejects found here.
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
            out.write(f"rejected_count={len(rejected)}\n")


if __name__ == "__main__":
    main()
