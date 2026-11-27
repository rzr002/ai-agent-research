"""Build the offline reader from daily Markdown and optional arXiv review JSON."""

import base64
import gzip
import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

from excalidraw import build_scene

READER = Path(__file__).resolve().parent
ROOT = READER.parent
REPORT_NAME = re.compile(r"^(\d{4}-\d{2}-\d{2})-(?:论文推荐|paper-recommendations)\.md$")
HEADING = re.compile(r"^#{2,6}\s+(.+)$", re.MULTILINE)
ARXIV = re.compile(r"https?://arxiv\.org/(?:abs|html|pdf)/(\d{4}\.\d{4,5})(?:v\d+)?")
LINK = re.compile(r"\[([^\[\]\n]+)\]\((https?://[^\s)]+)\)")
CREDIT_FIELDS = {
    "作者": "authors",
    "完整署名": "fullAuthors",
    "署名机构": "affiliations",
    "团队背景": "team",
    "署名备注": "notes",
    "署名来源": "sources",
}
CLASSIFICATION_FIELDS = {
    "主要方向": "primary",
    "关联方向": "related",
    "研究问题": "problem",
    "应用场景": "scenario",
}
SELECTION_FIELDS = {
    "首发日期": "firstPublic",
    "发表状态": "venue",
    "入选理由": "reason",
    "影响依据": "influence",
    "影响来源": "influenceSources",
    "引用记录": "citations",
}
METADATA_FIELDS = CREDIT_FIELDS | CLASSIFICATION_FIELDS | SELECTION_FIELDS
METADATA_LINE = re.compile(r"^(?:[-*]\s+)?(" + "|".join(METADATA_FIELDS) + r")\s*[:：]\s*(.*)$")


def clean(text):
    return re.sub(r"\*\*|\x60", "", text).strip()


def parse_metadata(body):
    values = {}
    content = []
    for line in body.splitlines():
        match = METADATA_LINE.fullmatch(clean(line))
        if not match:
            content.append(line)
            continue
        label, value = match.groups()
        field = METADATA_FIELDS[label]
        if field in ("sources", "influenceSources"):
            values[field] = [{"label": name, "url": url} for name, url in LINK.findall(value)]
        else:
            values[field] = value
    return values, "\n".join(content).strip()


def read_papers(markdown, date, reviews, topic_ids):
    seen = set()
    headings = list(HEADING.finditer(markdown))
    for index, match in enumerate(headings):
        end = headings[index + 1].start() if index + 1 < len(headings) else len(markdown)
        metadata, body = parse_metadata(markdown[match.end():end])
        arxiv = ARXIV.search(match[1]) or ARXIV.search(body)
        if arxiv is None or arxiv[1] in seen:
            continue
        paper_id = arxiv[1]
        seen.add(paper_id)

        heading = clean(LINK.sub(r"\1", match[1]))
        heading = re.sub(r"^\d+[.、)）]\s*", "", heading)
        priority, separator, title = heading.partition(" · ")
        if not separator:
            title, priority = priority, ""
        paragraphs = re.split(r"\n\s*\n", body)
        summary = next((clean(p) for p in paragraphs if p and not p.lstrip().startswith(("[", "#", "|"))), "")
        summary = re.sub(r"\s*\n\s*", " ", LINK.sub(r"\1", summary))
        links = {"https://arxiv.org/abs/" + paper_id: "arXiv 原文"}
        for label, url in LINK.findall(body):
            if not ARXIV.search(url) or "/abs/" not in url:
                links.setdefault(url, label)
        classification = {key: metadata.get(key, "") for key in CLASSIFICATION_FIELDS.values()}
        for key in ("primary", "related"):
            if classification[key] not in topic_ids:
                classification[key] = ""
        yield {
            "id": paper_id,
            "date": date,
            "title": title,
            "priority": priority,
            "summary": summary,
            "credits": {key: metadata[key] for key in CREDIT_FIELDS.values() if key in metadata},
            "classification": classification,
            "selection": {key: metadata[key] for key in SELECTION_FIELDS.values() if key in metadata},
            "links": [{"label": label, "url": url} for url, label in links.items()],
            "review": reviews.get(paper_id),
        }


def inline_json(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def packed(data):
    return base64.b64encode(gzip.compress(data, compresslevel=6, mtime=0)).decode("ascii")


def write_output(destination, content):
    with NamedTemporaryFile("w", encoding="utf-8", dir=ROOT, prefix=".reader-", delete=False) as output:
        output.write(content)
    Path(output.name).replace(destination)


def main():
    reviews = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in (READER / "reviews").glob("*.json")}
    taxonomy = json.loads((READER / "taxonomy.json").read_text(encoding="utf-8"))
    topics = [topic["id"] for branch in taxonomy["branches"] for topic in branch["topics"]]
    topic_ids = set(topics)
    if len(topics) != len(topic_ids):
        raise ValueError("The research map contains duplicate topic IDs.")
    issues = {}
    for path in sorted((ROOT / "DailyPapers").glob("*.md"), reverse=True):
        match = REPORT_NAME.fullmatch(path.name)
        if match:
            issues.setdefault(match[1], list(read_papers(path.read_text(encoding="utf-8"), match[1], reviews, topic_ids)))

    latest = next(iter(issues), "")
    collections = {}
    for path in sorted((ROOT / "Collections").glob("*.md"), reverse=True):
        markdown = path.read_text(encoding="utf-8")
        heading = re.search(r"^# (.+)$", markdown, re.MULTILINE)
        if not heading or path.stem in issues or path.stem in ("all", "map", "papers"):
            raise ValueError(f"Invalid collection: {path}")
        intro = HEADING.split(markdown[heading.end():], maxsplit=1)[0].strip()
        collections[path.stem] = {"title": heading[1].strip(), "intro": intro}
        issues[path.stem] = list(read_papers(markdown, path.stem, reviews, topic_ids))

    archive_by_id = {}
    for edition in issues.values():
        for paper in edition:
            archive_by_id.setdefault(paper["id"], paper)
    archive = list(archive_by_id.values())
    scene = build_scene(taxonomy, latest, archive)
    # A one-day view should fit that day's tree even after years of accumulated papers.
    day_scenes = {}
    if len(issues) > 1:
        for day, edition in issues.items():
            elements = build_scene(taxonomy, day, edition)["elements"]
            board = [e for e in elements if e.get("customData", {}).get("kind") != "reference"]
            day_scenes[day] = packed(inline_json(board).encode("utf-8"))
    canvas = READER / "canvas" / "dist"
    source = (READER / "site.html").read_text(encoding="utf-8")
    assets = {
        "STYLES": (READER / "style.css").read_text(encoding="utf-8"),
        "APP": (READER / "app.js").read_text(encoding="utf-8"),
        "FIGURES": (READER / "figures.js").read_text(encoding="utf-8"),
        "MAP": (READER / "map.js").read_text(encoding="utf-8"),
        "DATA": inline_json(issues),
        "COLLECTIONS": inline_json(collections),
        "TAXONOMY": inline_json(taxonomy),
        "EXCALIDRAW": inline_json(scene),
        "DAYS": inline_json(day_scenes),
        "CANVAS_JS": packed((canvas / "board.js").read_bytes()),
        "CANVAS_CSS": packed((canvas / "board.css").read_bytes()),
    }
    html = re.sub(r"@@([A-Z_]+)@@", lambda match: assets[match[1]], source)
    destination = ROOT / "index.html"
    write_output(ROOT / "AI-Agent-研究地图.excalidraw", json.dumps(scene, ensure_ascii=False, indent=2) + "\n")
    write_output(destination, html)
    print(f"{destination} · {len(issues)} issues · {sum(map(len, issues.values()))} papers")


if __name__ == "__main__":
    main()
