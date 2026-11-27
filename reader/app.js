"use strict";

const issues = JSON.parse(document.querySelector("#paper-data").textContent);
const collections = JSON.parse(document.querySelector("#collection-data").textContent);
const dates = Object.keys(issues).filter(key => !(key in collections)).sort().reverse();
const scopes = [...dates, ...Object.keys(collections)];
const papersById = new Map();
for (const scope of scopes) {
  for (const paper of issues[scope]) {
    if (!papersById.has(paper.id)) papersById.set(paper.id, paper);
  }
}
const allPapers = [...papersById.values()];
function scopeLabel(scope) {
  if (scope === "all") return "全部论文";
  return collections[scope]?.title || scope + " 日报";
}
function paperDate(paper) {
  return paper.selection?.firstPublic || paper.date;
}
const tabs = [
  ["problem", "研究问题"],
  ["prior", "前人工作"],
  ["intuition", "核心直觉"],
  ["method", "方法与实验"],
];
const issueInput = document.querySelector("#issue");
const searchInput = document.querySelector("#search");
const list = document.querySelector("#paper-list");
const reader = document.querySelector("#reader");
const count = document.querySelector("#paper-count");
let activePaper;
let activeTab = "problem";
const reviewObservers = [];

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, className = "") {
  const node = element("button", label, className);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function sourceLinks(links = []) {
  const container = element("div", "", "source-links");
  for (const {label, url} of links) {
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) continue;
    const link = element("a", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    container.append(link);
  }
  return container;
}

function visiblePapers() {
  const query = searchInput.value.toLowerCase().trim();
  const papers = issueInput.value === "all" ? allPapers : issues[issueInput.value] || [];
  return papers.filter(paper => [paper.title, paper.id, paper.summary, paper.credits.authors,
    paper.credits.fullAuthors, paper.credits.affiliations, paper.credits.team, paper.classification.problem,
    paper.classification.scenario, topicsById.get(paper.classification.primary)?.topic.name,
    ...(paper.review?.topics || [])]
    .join(" ").toLowerCase().includes(query));
}

function renderList() {
  list.replaceChildren();
  const collection = collections[issueInput.value];
  const about = document.querySelector("#collection-about");
  about.hidden = !collection?.intro;
  about.querySelector("p").textContent = collection?.intro || "";
  const visible = visiblePapers();
  count.textContent = `${visible.length} 篇`;
  if (!visible.length) list.append(element("p", searchInput.value ? "没有匹配的论文。" : "这期没有新推荐。", "empty"));
  for (const paper of visible) {
    const node = button("", () => {
      const keepFocus = document.activeElement === node;
      openPaper(paper, "problem");
      if (window.matchMedia("(max-width: 680px)").matches) {
        reader.querySelector("h2")?.focus({preventScroll: true});
        reader.scrollIntoView({block: "start"});
      } else if (keepFocus) {
        list.querySelector('[aria-current="true"]')?.focus({preventScroll: true});
      }
    }, "paper-button");
    node.setAttribute("aria-current", String(paper === activePaper));
    const topic = topicsById.get(paper.classification.primary)?.topic.name;
    const status = paper.selection?.firstPublic && topic ? topic : (paper.review ? "审稿详解" : "日报摘要");
    node.append(
      element("span", [paper.priority, status].filter(Boolean).join(" · "), "priority"),
      element("strong", paper.title),
    );
    if (paper.selection?.firstPublic) node.append(element("span", paper.classification.problem, "shelf-question"));
    node.append(element("small", issueInput.value === "all" || paper.selection?.firstPublic ? `${paperDate(paper)} · ${paper.id}` : `arXiv:${paper.id}`));
    list.append(node);
  }
}

function renderEvidence(item) {
  const note = element("aside", "", "research-evidence");
  const text = element("p");
  text.append(element("strong", item.kind), document.createTextNode(item.text));
  note.append(text);
  if (item.links?.length) note.append(sourceLinks(item.links));
  return note;
}

function renderBlock(block) {
  switch (block.type) {
    case "p": return element("p", block.text);
    case "evidence": return renderEvidence(block);
    case "flow": return renderFlow(block);
    case "waffle": return renderWaffle(block);
    case "trace": return renderTrace(block);
    case "tree": return renderTree(block);
    case "chart": return renderCharts(block);
    case "formula": return renderFormula(block);
    case "comparison": return renderComparison(block);
    default: throw new Error("无法识别的精读内容类型 " + block.type);
  }
}

function legacyBlocks(section, key, review) {
  const blocks = (section.paragraphs || []).map(text => ({type: "p", text}));
  if (key === "intuition" && review.charts?.length) blocks.push({type:"chart", charts:review.charts});
  if (key === "method" && review.flow?.length) blocks.push({type:"flow", title:review.example || "方法流程", steps:review.flow});
  if (key === "method" && review.formula) blocks.push({type:"formula", expression:review.formula.expression, intuition:review.formula.explanation});
  return blocks.concat((section.evidence || []).map(item => ({...item, type:"evidence"})));
}

function renderSection(review, key, label) {
  const section = review.sections[key];
  const body = element("section", "", "review-section");
  body.id = "section-" + key;
  const heading = element("h3", section.title);
  body.append(element("p", label, "section-label"), heading);
  for (const block of section.blocks || legacyBlocks(section, key, review)) body.append(renderBlock(block));
  return body;
}

function readingRecord(reading) {
  const details = element("details", "", "team-details reading-record");
  details.append(element("summary", "精读记录与原文依据"));
  const model = reading.model === "gpt-6.2-astra" ? "GPT-6.2 Astra" : reading.model;
  details.append(element("p", [model, reading.effort, reading.version].filter(Boolean).join(" · ")),
    element("p", reading.scope), sourceLinks(reading.sources));
  return details;
}

function renderCredits(credits) {
  const block = element("div", "", "paper-credits");
  if (credits.authors) {
    const byline = element("p", "", "byline");
    byline.append(element("strong", "作者"), document.createTextNode(credits.authors));
    block.append(byline);
  }
  const rows = [
    ["完整署名", credits.fullAuthors],
    ["署名机构", credits.affiliations],
    ["团队背景", credits.team],
    ["署名与资助备注", credits.notes],
  ].filter(([, value]) => value);
  if (rows.length) {
    const details = element("details", "", "team-details");
    details.append(element("summary", "署名机构与团队背景"));
    const attributes = element("dl");
    for (const [label, value] of rows) attributes.append(element("dt", label), element("dd", value));
    details.append(attributes);
    if (credits.sources?.length) details.append(sourceLinks(credits.sources));
    block.append(details);
  }
  return block;
}

function renderReader() {
  for (const observer of reviewObservers.splice(0)) observer.disconnect();
  reader.replaceChildren();
  if (!activePaper) {
    reader.append(element("p", "选择一篇论文查看摘要或审稿详解。", "empty"));
    return;
  }
  const {title, id, date, priority, review, summary, links, credits} = activePaper;
  const header = element("div", "", "paper-head");
  const heading = element("h2", review?.title || title);
  heading.tabIndex = -1;
  header.append(
    element("p", [priority, collections[date]?.title || date, `arXiv:${id}`].filter(Boolean).join(" · "), "eyebrow"),
    heading,
    element("p", review?.takeaway || summary || "打开原文了解论文内容。", "lede"),
    renderClassification(activePaper),
    renderCredits(credits),
    sourceLinks(links),
  );
  const selection = activePaper.selection;
  if (selection?.firstPublic) {
    const evidence = element("aside", "", "paper-selection");
    evidence.append(element("h3", "为什么入选"), element("p", "首发 " + selection.firstPublic + " · " + selection.venue));
    if (selection.reason) evidence.append(element("p", selection.reason));
    if (selection.influence) evidence.append(element("p", selection.influence));
    if (selection.citations) evidence.append(element("small", selection.citations));
    if (selection.influenceSources?.length) evidence.append(sourceLinks(selection.influenceSources));
    header.append(evidence);
  }
  if (review?.reading) header.append(readingRecord(review.reading));
  reader.append(header);
  const availableTabs = tabs.filter(([key]) => review?.sections?.[key]);
  if (!availableTabs.length) {
    reader.append(element("p", "已收录日报摘要，审稿详解待补充。", "empty"));
    return;
  }
  if (!availableTabs.some(([key]) => key === activeTab)) activeTab = availableTabs[0][0];
  const nav = element("nav", "", "review-nav");
  nav.setAttribute("aria-label", "精读章节");
  const article = element("article", "", "review-body");
  for (const [key, label] of availableTabs) {
    const link = element("a", label);
    link.href = "#" + [issueInput.value, id, key].join("/");
    link.dataset.section = key;
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeTab = key;
      updateHash();
      jumpToSection(key);
    });
    nav.append(link);
    article.append(renderSection(review, key, label));
  }
  reader.append(nav, article);
  markSection(activeTab);
}

function updateHash(replace = false) {
  const hash = activePaper ? `#${issueInput.value}/${activePaper.id}/${activeTab}` : `#${issueInput.value}`;
  if (location.hash === hash) return;
  if (replace) history.replaceState(null, "", hash);
  else history.pushState(null, "", hash);
}

function markSection(key) {
  for (const link of reader.querySelectorAll(".review-nav a")) {
    if (link.dataset.section === key) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function jumpToSection(key) {
  markSection(key);
  document.getElementById("section-" + key)?.scrollIntoView({block: "start"});
}

function openPaper(paper, tab = "problem", replace = false) {
  activePaper = paper;
  activeTab = tab;
  mapNavigation.href = "#map/" + issueInput.value;
  renderList();
  renderReader();
  updateHash(replace);
}

function restoreLocation() {
  const [date, id, section] = location.hash.slice(1).split("/");
  if (!date || date === "map") {
    showResearchMap(id, section);
    return;
  }
  const cameFromMap = !mapWorkspace.hidden;
  showWorkspace(false);
  issueInput.value = date === "all" || scopes.includes(date) ? date : scopes[0] || "all";
  if (id && !visiblePapers().some(paper => paper.id === id)) searchInput.value = "";
  const papers = visiblePapers();
  openPaper(papers.find(paper => paper.id === id) || papers[0], section, true);
  if (id && section && section !== "problem" && activePaper?.review?.sections?.[section]) {
    jumpToSection(section);
  } else if (cameFromMap || id) {
    if (id && window.matchMedia("(max-width: 680px)").matches) {
      reader.scrollIntoView({block: "start"});
    } else {
      window.scrollTo(0, 0);
    }
    reader.querySelector("h2")?.focus({preventScroll: true});
  }
}

for (const date of scopes) {
  const option = element("option", scopeLabel(date));
  option.value = date;
  issueInput.append(option);
}
const allOption = element("option", scopeLabel("all"));
allOption.value = "all";
issueInput.append(allOption);
document.querySelector("#edition").textContent = dates.length ? `最新一期 · ${dates[0]}` : "";
issueInput.addEventListener("change", () => openPaper(visiblePapers()[0]));
searchInput.addEventListener("input", () => {
  const matches = visiblePapers();
  if (matches.includes(activePaper)) renderList();
  else openPaper(matches[0], "problem", true);
});
let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (digestWorkspace.hidden || scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    const sections = [...reader.querySelectorAll(".review-section")];
    const last = sections.filter(node => node.getBoundingClientRect().top <= 90).pop() || sections[0];
    if (last) markSection(last.id.slice("section-".length));
  });
}, {passive: true});
window.addEventListener("hashchange", restoreLocation);
restoreLocation();
