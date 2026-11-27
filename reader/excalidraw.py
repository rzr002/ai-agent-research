"""Lay out the paper archive as an editable, two-sided Excalidraw mind map."""

import re
from collections import defaultdict
from unicodedata import east_asian_width


INK = "#29323b"
MUTED = "#515c62"
LINE_HEIGHT = 1.25
BRANCH_WIDTH = 330
TOPIC_WIDTH = 272
PAPER_WIDTH = 334
ROW_GAP = 14
BAND_GAP = 42
OPEN_PUNCT = set("（【《〈「『“‘([{")
CLOSE_PUNCT = set("，。、；：！？％）】》〉」』”’…,.!?;:%)]}")
TOKENS = re.compile(r"[a-zA-Z0-9]+(?:[-'’][a-zA-Z0-9]+)*|[^\S\n]+|.")


def measure(text, size):
    """Reserve a little room for differences between handwriting and CJK fallback fonts."""
    return size * sum(1.04 if east_asian_width(c) in {"F", "W"} else
                      .85 if c in "WM@%" else .35 if c in " il.,:|!" else .62 for c in text)


def wrap_paragraph(paragraph, width, size):
    if measure(paragraph, size) <= width:
        return paragraph
    # Keep Latin words whole and bind punctuation to the character it belongs to.
    units, opening = [], ""
    for token in TOKENS.findall(paragraph):
        for part in list(token) if measure(token, size) > width else (token,):
            if part in OPEN_PUNCT or (opening and part.isspace()):
                opening += part
            elif units and not opening and (part in CLOSE_PUNCT or part.isspace()):
                units[-1] += part
            else:
                units.append(opening + part)
                opening = ""
    if opening:
        units.append(opening)
    if not units:
        return ""

    # Balance adjacent lines and favour breaks after clauses or spaces.
    lengths = [measure(unit, size) for unit in units]
    ink = [measure(unit.rstrip(), size) for unit in units]
    cost = [float("inf")] * len(units) + [0]
    breaks = [len(units)] * len(units)
    for start in reversed(range(len(units))):
        used = 0
        for end in range(start, len(units)):
            visible = used + ink[end]
            if end > start and visible > width:
                break
            slack = max(0, 1 - visible / width)
            at_end = end + 1 == len(units)
            natural = units[end][-1].isspace() or units[end][-1] in CLOSE_PUNCT
            score = 1 + slack ** 2 * (.6 if at_end else 1) + cost[end + 1]
            if not (at_end or natural):
                score += .1
            if score < cost[start]:
                cost[start], breaks[start] = score, end + 1
            used += lengths[end]

    lines, start = [], 0
    while start < len(units):
        end = breaks[start]
        lines.append("".join(units[start:end]).strip())
        start = end
    return "\n".join(lines)


def wrap(text, width, size):
    return "\n".join(wrap_paragraph(p, width, size) for p in text.split("\n"))


class Scene:
    def __init__(self):
        self.elements = []

    def add(self, kind, x, y, width, height, data, **values):
        number = len(self.elements) + 1
        self.elements.append({
            "id": f"agent-map-{number}", "type": kind,
            "x": x, "y": y, "width": width, "height": height, "angle": 0,
            "strokeColor": INK, "backgroundColor": "transparent", "fillStyle": "solid",
            "strokeWidth": 2, "strokeStyle": "solid", "roughness": 1,
            "opacity": 100, "groupIds": [], "frameId": None, "roundness": None,
            "seed": 7069 * number, "version": 1, "versionNonce": number,
            "isDeleted": False, "boundElements": [], "updated": 1, "link": None,
            "locked": False, "customData": data, **values,
        })

    def connect(self, start, end, color, weight, data):
        x, y = start
        dx, dy = end[0] - x, end[1] - y
        points = [[0, 0], [dx, dy]]
        if dx and abs(dy) > 5:
            points = [[0, 0], [dx * .24, dy * .1], [dx * .72, dy * .88], [dx, dy]]
        self.add("line", x, y, abs(dx), abs(dy), {**data, "kind": "edge"}, points=points,
                 roundness={"type": 2}, strokeColor=color, strokeWidth=weight,
                 startBinding=None, endBinding=None, startArrowhead=None, endArrowhead=None)


class Node:
    def __init__(self, data, width, color, *, shape=None, fill="transparent", align="left",
                 pad_x=0, pad_y=0, link=None):
        self.data, self.width, self.color = data, width, color
        self.shape, self.fill, self.align = shape, fill, align
        self.pad_x, self.pad_y, self.link = pad_x, pad_y, link
        self.height, self.labels = 2 * pad_y, []

    def label(self, role, text, size, color, gap=0):
        width = self.width - 2 * self.pad_x
        rendered = wrap(text, width, size)
        height = (rendered.count("\n") + 1) * size * LINE_HEIGHT
        self.labels.append((role, rendered, text, size, color, height, self.height - self.pad_y + gap))
        self.height += gap + height

    def draw(self, scene, x, center_y):
        top = center_y - self.height / 2
        kind = self.data["kind"]
        group = [f"node-{len(scene.elements) + 1}"]
        if self.shape:
            scene.add(self.shape, x, top, self.width, self.height, {**self.data, "part": "shape"},
                      strokeColor=self.color, backgroundColor=self.fill, roughness=1.6,
                      strokeWidth=2.6 if kind in {"root", "branch"} else 1.6,
                      roundness={"type": 3} if self.shape == "rectangle" else None,
                      groupIds=group, link=self.link)
        width = self.width - 2 * self.pad_x
        for role, rendered, original, size, color, height, offset in self.labels:
            label_x, label_y = x + self.pad_x, top + offset
            scene.add("text", label_x, label_y, width, height, {**self.data, "part": role},
                      text=rendered, originalText=original, fontSize=size, fontFamily=5,
                      textAlign=self.align, verticalAlign="top", lineHeight=LINE_HEIGHT,
                      containerId=None, autoResize=False, strokeColor=color, groupIds=group,
                      link=self.link if role == "title" else None)
            if kind == "topic" and role == "title":
                length = min(width, max(measure(line, size) for line in rendered.splitlines()) + 5)
                left = label_x + (width - length if self.align == "right" else 0)
                scene.add("line", left, label_y + height + 1, length, 1, {**self.data, "part": "underline"},
                          points=[[0, 0], [length * .48, 1], [length, 0]], strokeWidth=1.5,
                          strokeColor=self.color, groupIds=group, startBinding=None, endBinding=None,
                          startArrowhead=None, endArrowhead=None)


def paper_node(paper, branch_data, color):
    cls = paper["classification"]
    data = {**branch_data, "kind": "paper", "paperId": paper["id"], "date": paper["date"]}
    node = Node(data, PAPER_WIDTH, color, shape="rectangle", fill="#fffbee", pad_x=16, pad_y=13,
                link=f"https://arxiv.org/abs/{paper['id']}")
    node.label("title", paper["title"], 22, INK)
    node.label("question", cls["problem"] or "研究问题待补充", 15, INK, gap=6)
    display_date = paper.get("selection", {}).get("firstPublic", paper["date"])
    node.label("context", " · ".join(filter(None, [display_date, cls["scenario"]])), 13, MUTED, gap=7)
    return node


def stack_height(nodes):
    return sum(node.height for node in nodes) + ROW_GAP * max(0, len(nodes) - 1)


def branch_layout(branch, side, papers_by_topic):
    data = {"branchId": branch.get("id") or branch["topics"][0]["id"]}
    color = branch["color"]
    paper_count = sum(len(papers_by_topic[t["id"]]) for t in branch["topics"])
    heading = Node({**data, "kind": "branch", "paperCount": paper_count}, BRANCH_WIDTH, color, shape="rectangle",
                   fill=branch["fill"], align="center", pad_x=12, pad_y=14)
    heading.label("title", branch["name"], 25, color)
    heading.label("question", branch["question"], 15, INK, gap=5)
    if paper_count:
        heading.label("count", f"{paper_count} 篇论文", 18, color, gap=5)
    rows = []
    for topic in branch["topics"]:
        topic_data = {**data, "topicId": topic["id"]}
        topic_papers = papers_by_topic[topic["id"]]
        label = Node({**topic_data, "kind": "topic", "paperCount": len(topic_papers)}, TOPIC_WIDTH, color,
                     align="left" if side == 1 else "right")
        label.label("title", topic["name"], 20, INK)
        label.label("question", topic["question"], 14, MUTED, gap=6)
        if topic_papers:
            label.label("count", f"{len(topic_papers)} 篇论文", 16, color, gap=4)
        paper_nodes = [paper_node(paper, topic_data, color) for paper in topic_papers]
        rows.append((label, paper_nodes, max(label.height, stack_height(paper_nodes))))
    height = max(heading.height, sum(row[2] for row in rows) + ROW_GAP * max(0, len(rows) - 1))
    return heading, rows, height


def draw_branch(scene, side, band, center, root, layout):
    heading, rows, height = layout
    color = heading.color
    # Outer branches lean towards the centre to open the fan on both sides.
    branch_inner = 186 if band else 222
    topic_inner = branch_inner + BRANCH_WIDTH + (95 if band else 82)
    paper_inner = topic_inner + TOPIC_WIDTH + 64

    def box_x(inner, node):
        return inner if side == 1 else -inner - node.width

    start = (side * root.width * (.39 if band else .5), band * root.height * .3)
    scene.connect(start, (side * branch_inner, center), color, 3, heading.data)
    heading.draw(scene, box_x(branch_inner, heading), center)
    row_top = center - height / 2
    for topic, papers, row_height in rows:
        row_center = row_top + row_height / 2
        branch_port_y = center + max(-10, min(10, (row_center - center) * .12))
        scene.connect((side * (branch_inner + heading.width), branch_port_y),
                      (side * (topic_inner - 7), row_center), color, 2, topic.data)
        topic.draw(scene, box_x(topic_inner, topic), row_center)
        paper_top = row_center - stack_height(papers) / 2
        for paper in papers:
            paper_center = paper_top + paper.height / 2
            scene.connect((side * (topic_inner + topic.width + 6), row_center),
                          (side * paper_inner, paper_center), color, 1.6, paper.data)
            paper.draw(scene, box_x(paper_inner, paper), paper_center)
            paper_top += paper.height + ROW_GAP
        row_top += row_height + ROW_GAP


def draw_references(scene, taxonomy, date, bottom):
    meta = {"kind": "reference"}
    intro = Node(meta, 1050, INK)
    intro.label("title", "分类依据与延伸阅读", 24, INK)
    intro.label("scope", taxonomy["scope"], 16, MUTED, gap=8)
    if date:
        intro.label("date", f"更新至 {date}", 14, MUTED, gap=5)
    intro.draw(scene, -525, bottom + intro.height / 2)
    column_top = [bottom + intro.height + 15] * 2
    for i, source in enumerate(taxonomy["sources"]):
        col = i % 2
        ref = Node(meta, 500, INK, link=source["url"])
        ref.label("title", source["label"], 15, "#41588a")
        ref.draw(scene, -525 + col * 550, column_top[col] + ref.height / 2)
        column_top[col] += ref.height + 8


def build_scene(taxonomy, date, papers):
    scene = Scene()
    by_topic = defaultdict(list)
    for paper in papers:
        by_topic[paper["classification"]["primary"]].append(paper)

    root = Node({"kind": "root"}, 215, "#423c35", shape="ellipse", fill="#ffe8a0",
                align="center", pad_x=15, pad_y=21)
    root.label("title", "AI Agent", 39, INK)
    root.label("subtitle", "研究地图", 21, INK)
    root.draw(scene, -root.width / 2, 0)

    branches = taxonomy["branches"]
    middle = (len(branches) + 1) // 2
    left = [branch_layout(b, -1, by_topic) for b in branches[:middle]]
    right = [branch_layout(b, 1, by_topic) for b in branches[middle:]]
    heights = [max(side[i][2] for side in (left, right) if i < len(side)) for i in range(len(left))]
    top = -(sum(heights) + BAND_GAP * max(0, len(heights) - 1)) / 2
    for i, height in enumerate(heights):
        center = top + height / 2
        band = 0 if abs(center) < height / 2 else (-1 if center < 0 else 1)
        for side, layouts in ((-1, left), (1, right)):
            if i < len(layouts):
                draw_branch(scene, side, band, center, root, layouts[i])
        top += height + BAND_GAP

    if by_topic[""]:
        pending = Node({"kind": "pending"}, 180, MUTED, shape="rectangle", fill="#f4f1eb",
                       align="center", pad_y=11)
        pending.label("title", "待归类", 22, INK)
        notes = [paper_node(paper, {"topicId": "", "branchId": ""}, MUTED) for paper in by_topic[""]]
        center = top + stack_height(notes) / 2
        scene.connect((0, root.height / 2), (0, center - pending.height / 2), MUTED, 1.6, pending.data)
        pending.draw(scene, -pending.width / 2, center)
        for note in notes:
            note_center = top + note.height / 2
            scene.connect((pending.width / 2, center), (250, note_center), MUTED, 1.6, note.data)
            note.draw(scene, 250, note_center)
            top += note.height + ROW_GAP

    draw_references(scene, taxonomy, date, top + 32)
    # Put connectors behind the nodes and keep the rest of the hand-drawn marks in order.
    elements = sorted(scene.elements, key=lambda el: el["customData"]["kind"] != "edge")
    return {"type": "excalidraw", "version": 2, "source": "https://excalidraw.com", "elements": elements,
            "appState": {"viewBackgroundColor": "#fffdf8", "theme": "light", "gridSize": None}, "files": {}}
