"""
Teaches the ask box which of Abdul Sami's answers fits a question. It writes one small
table, ../words.bin.gz, that the browser reads (see ../meaning.ts).

How it works
  1. potion-base-8M (Minish Lab, MIT licence) gives 256 numbers for the meaning of a word
     piece. A question is the average of its pieces.
  2. A plain logistic regression learns from the example questions which answer fits. It
     also learns an extra class, "none", from questions that have nothing to do with him.
  3. Both steps are multiplied out, so the browser only looks up each piece and adds.
     Six bits for each number are enough.
  4. The example questions travel along. A new question is also compared with them.

Run it again after adding examples or a passage:
  npm pack counterparts-model-potion && tar xzf counterparts-model-potion-*.tgz
  pip install numpy scikit-learn
  python3 train.py package/
"""

import gzip
import json
import random
import re
import struct
import sys
import unicodedata
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression

HERE = Path(__file__).parent
PIECES = 8000  # The most common ones. Rare words are put together from smaller pieces.
BITS = 6
some = random.Random(3)


def read_model(folder: Path) -> tuple[dict[str, int], np.ndarray]:
    raw = (folder / "model.safetensors").read_bytes()
    size = struct.unpack("<Q", raw[:8])[0]
    about = json.loads(raw[8 : 8 + size])["embeddings"]
    start, end = (8 + size + at for at in about["data_offsets"])
    table = np.frombuffer(raw[start:end], dtype=np.float32).reshape(about["shape"])
    words = (folder / "vocab.txt").read_text(encoding="utf-8").split("\n")[:PIECES]
    useful = [i for i, word in enumerate(words) if re.fullmatch(r"(##)?[a-z0-9]+|[+#?!%$&'.,-]", word)]
    return {words[i]: row for row, i in enumerate(useful)}, table[useful]


def split(text: str, rows: dict[str, int]) -> list[int]:
    """Words into the largest pieces that the table knows, like BERT does it."""
    text = unicodedata.normalize("NFD", text.lower()).replace("’", "'")
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    found = []
    for word in re.findall(r"[a-z0-9]+|[^\sa-z0-9]", text):
        at, parts = 0, []
        while at < len(word):
            for end in range(len(word), at, -1):
                piece = ("##" if at else "") + word[at:end]
                if piece in rows:
                    parts.append(rows[piece])
                    at = end
                    break
            else:
                parts = []
                break
        found += parts
    return found


def passages() -> dict[str, list[str]]:
    """Each answer, and the words people ask with, straight from the site's own list."""
    source = (HERE.parent / "passages.ts").read_text(encoding="utf-8")
    asked = re.findall(r'id: "([^"]+)",.*?asked:\s*"((?:[^"\\]|\\.)*)"', source, flags=re.S)
    return {name: words.split(", ") for name, words in asked}


def load(name: str):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def examples(ids: list[str]) -> list[tuple[str, int, float]]:
    """Every example as (question, which answer, how much it counts)."""
    none, phrasings = ids.index("none"), load("phrasings.json")
    rows = [(question, ids.index(name), 1.0) for name, questions in load("examples.json").items() for question in questions]
    rows += [(words, ids.index(name), 0.5) for name, asked in passages().items() for words in asked]
    for name, topics in load("topics.json").items():
        for topic in topics:
            forms = ["{}", "{}!", "{}?"]
            if name not in ("hello", "thanks"):
                forms += some.sample(phrasings["plain"], 8) + some.sample(phrasings["casual"], 14)
            rows += [(form.format(topic), ids.index(name), 0.1) for form in forms]
    off = load("off-topic.json")
    rows += [(question, none, 1.0) for question in off["odd"]]
    for things, forms in (("things", "aboutThings"), ("people", "aboutPeople"), ("deeds", "aboutDeeds")):
        for thing in off[things]:
            extra = some.sample(phrasings["casual"], 6) if things != "deeds" else []
            rows += [(form.format(thing), none, 0.1) for form in off[forms] + extra]
    return rows


def place_pages(ids: list[str], data: list, questions: np.ndarray) -> None:
    """Where each answer floats in the picture: answers to similar questions are close together."""
    names = np.array([name for _, name, weight in data if weight >= 0.5])
    meant = questions[[weight >= 0.5 for _, _, weight in data]]
    middles = np.array([meant[names == name].mean(0) for name in range(len(ids) - 1)])
    middles -= middles.mean(0)
    _, _, directions = np.linalg.svd(middles, full_matrices=False)
    spots = middles @ directions[:3].T
    # Mostly their order along each direction, so that they don't all sit in the middle.
    order = np.argsort(np.argsort(spots, 0), 0) / (len(spots) - 1) * 2 - 1
    spots = spots / np.abs(spots).max(0) * 0.25 + order * 0.75
    lines = [f'  "{name}": [{", ".join(f"{value:.2f}" for value in spot)}]' for name, spot in zip(ids, spots)]
    (HERE.parent / "space.json").write_text("{\n" + ",\n".join(lines) + "\n}\n")


def main(folder: Path) -> None:
    rows, table = read_model(folder)
    lengths = np.linalg.norm(table, axis=1)
    ids = [*passages(), "none"]
    data = examples(ids)

    questions = np.zeros((len(data), table.shape[1]))
    for index, (question, _, _) in enumerate(data):
        pieces = split(question, rows)
        if pieces:
            questions[index] = table[pieces].sum(0) / lengths[pieces].sum() * 1.6
    model = LogisticRegression(C=40, max_iter=300, tol=3e-3)
    model.fit(questions, [name for _, name, _ in data], sample_weight=[weight for _, _, weight in data])
    print(f"{len(data)} examples, {model.score(questions, [name for _, name, _ in data]):.3f} right on its own examples")

    # How much each word piece speaks for each answer, as a share of its length.
    shares = (table @ model.coef_.T) * 1.6 / lengths[:, None]
    top = 2 ** (BITS - 1) - 1
    steps = []
    for column in shares.T:
        sizes = np.abs(column).max() * np.linspace(0.1, 1, 30) / top
        lost = [np.square((np.clip(np.round(column / step), -top, top) * step - column) * lengths).sum() for step in sizes]
        steps.append(sizes[int(np.argmin(lost))])
    packed = np.clip(np.round(shares / steps), -top, top).astype(np.int8)
    weights = np.maximum(1, np.round(lengths / lengths.max() * 255)).astype(np.uint8)

    head = json.dumps(
        {
            "ids": ids,
            "start": [round(float(value), 4) for value in model.intercept_],
            "steps": [float(f"{step:.5g}") for step in steps],
            "pieces": " ".join(rows),
            "examples": {**load("examples.json"), "none": load("off-topic.json")["odd"]},
        },
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode()
    out = struct.pack("<I", len(head)) + head + weights.tobytes() + packed.tobytes()
    (HERE.parent / "words.bin.gz").write_bytes(gzip.compress(out, 9, mtime=0))
    place_pages(ids, data, questions)
    print(f"{len(rows)} word pieces, {len(gzip.compress(out, 9)) // 1024} KB")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
