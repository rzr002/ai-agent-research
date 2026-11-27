const mapTaxonomy = JSON.parse(document.querySelector("#taxonomy-data").textContent);
const mapWorkspace = document.querySelector("#map-workspace");
const digestWorkspace = document.querySelector("#digest-workspace");
const mapNavigation = document.querySelector("#open-map");
const digestNavigation = document.querySelector("#open-digest");
const topicsById = new Map(mapTaxonomy.branches.flatMap(branch =>
  branch.topics.map(topic => [topic.id, {topic, branch}])
));

let activeBoard;
let loadedScene;
let dayScenes;
let boardScript;

async function unpackBoardAsset(encoded) {
  const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

async function loadBoardEngine() {
  if (window.AgentCanvas) return;
  if (!boardScript) {
    boardScript = (async () => {
      const [js, css] = await Promise.all(["#board-js", "#board-css"].map(selector =>
        unpackBoardAsset(document.querySelector(selector).textContent)
      ));
      const style = document.createElement("style");
      style.textContent = css;
      const script = document.createElement("script");
      script.textContent = js;
      document.head.append(style, script);
      if (!window.AgentCanvas) throw new Error("画布组件初始化失败");
    })().catch(error => {
      boardScript = null;
      throw error;
    });
  }
  await boardScript;
}

async function sceneForScope(scope) {
  loadedScene ??= JSON.parse(document.querySelector("#map-scene").textContent);
  dayScenes ??= JSON.parse(document.querySelector("#map-days").textContent);
  const elements = dayScenes[scope]
    ? JSON.parse(await unpackBoardAsset(dayScenes[scope]))
    : loadedScene.elements.filter(el => el.customData?.kind !== "reference");
  return {...loadedScene, elements};
}

function showWorkspace(isMap) {
  document.body.classList.toggle("board-open", isMap);
  if (!isMap && activeBoard) {
    activeBoard.dispose();
    activeBoard = null;
  }
  mapWorkspace.hidden = !isMap;
  digestWorkspace.hidden = isMap;
  mapNavigation.setAttribute("aria-current", isMap ? "page" : "false");
  digestNavigation.setAttribute("aria-current", isMap ? "false" : "page");
}

function downloadMap() {
  const scene = document.querySelector("#map-scene").textContent;
  const url = URL.createObjectURL(new Blob([scene], {type: "application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "AI-Agent-研究地图.excalidraw";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderClassification(paper) {
  const {primary, related, problem, scenario} = paper.classification;
  if (!(primary || problem || scenario)) return element("div");
  const block = element("div", "", "paper-classification");
  const current = topicsById.get(primary);
  if (current) {
    const link = element("a", `${current.branch.name} › ${current.topic.name}`);
    link.href = `#map/${paper.date}/${primary}`;
    block.append(link);
  }
  if (problem) block.append(element("p", problem));
  const relatedTopic = topicsById.get(related)?.topic.name;
  const extra = [scenario, relatedTopic && `关联方向 · ${relatedTopic}`].filter(Boolean).join(" · ");
  if (extra) block.append(element("p", extra, "secondary"));
  return block;
}

function mapMenu(label, className) {
  const menu = element("details", "", "board-menu " + className);
  const trigger = element("summary", label);
  const panel = element("div", "", "board-panel");
  menu.append(trigger, panel);
  menu.addEventListener("toggle", () => {
    if (!menu.open) return;
    for (const other of mapWorkspace.querySelectorAll(".board-menu[open]")) {
      if (other !== menu) other.open = false;
    }
  });
  return {menu, panel};
}

document.addEventListener("pointerdown", event => {
  for (const menu of mapWorkspace.querySelectorAll(".board-menu[open]")) {
    if (!menu.contains(event.target)) menu.open = false;
  }
}, true);

mapWorkspace.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  for (const menu of mapWorkspace.querySelectorAll(".board-menu[open]")) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

function paperLocator(papers, scope) {
  const {menu, panel} = mapMenu("地图目录", "locator-menu");
  const visit = navigate => () => {
    menu.open = false;
    navigate(activeBoard);
  };
  const directions = element("details", "", "direction-index");
  directions.append(element("summary", "按研究方向定位"));
  for (const branch of mapTaxonomy.branches) {
    const group = element("div", "", "direction-group");
    group.style.setProperty("--branch-color", branch.color);
    group.append(button(branch.name, visit(board => board.focusBranch(branch.id || branch.topics[0].id))));
    for (const topic of branch.topics) {
      group.append(button(topic.name, visit(board => board.focusTopic(topic.id))));
    }
    directions.append(group);
  }
  panel.append(directions);
  const heading = element("h3", (scope === "all" ? "全部论文" : "本期论文") + " · " + papers.length);
  panel.append(heading);
  if (!papers.length) panel.append(element("p", "这期没有推荐论文。"));
  for (const paper of papers) {
    const row = button("", visit(board => board.focusPaper(paper.date, paper.id)), "locate-paper");
    const entry = topicsById.get(paper.classification.primary);
    const label = [scope === "all" && paperDate(paper), entry?.topic.name || "待归类"].filter(Boolean).join(" · ");
    row.append(element("small", label), element("strong", paper.title));
    panel.append(row);
  }
  return menu;
}

function boardReferences() {
  const {menu, panel} = mapMenu("更多", "reference-menu");
  menu.querySelector("summary").setAttribute("aria-label", "更多地图选项");
  panel.append(button("下载 Excalidraw 总图", downloadMap, "export-board"));
  panel.append(element("h3", "分类依据与参考综述"), element("p", mapTaxonomy.scope));
  const list = element("ul");
  for (const source of mapTaxonomy.sources) {
    const item = element("li");
    item.append(sourceLinks([source]), element("p", source.basis));
    list.append(item);
  }
  panel.append(list);
  return menu;
}

async function showResearchMap(requestedScope, topicId) {
  activeBoard?.dispose();
  activeBoard = null;
  showWorkspace(true);
  const scope = scopes.includes(requestedScope) || requestedScope === "all" ? requestedScope : "all";
  const papers = scope === "all" ? allPapers : issues[scope];
  const header = element("header", "", "board-header");
  const identity = element("div", "", "board-identity");
  const title = element("h1", mapTaxonomy.title);
  identity.innerHTML = '<svg aria-hidden="true" viewBox="0 0 36 36" fill="none"><path d="M5 27.7l4.8-1.2L29 7.5l-4-4L6.2 22.7 5 27.7Z" fill="#e4dcff" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m21.8 7 4 4M7.1 22.6l3 3.1M13 29.5c5.2-1.8 8.4 2.7 18.1-1.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  identity.append(title, element("span", "拖动平移 · 点击方向放大 · 点击论文阅读", "board-hint"));
  const controls = element("nav", "", "board-controls");
  controls.setAttribute("aria-label", "研究地图工具");
  const date = element("select");
  date.setAttribute("aria-label", "研究地图范围");
  for (const key of ["all", ...scopes]) {
    const option = element("option", scopeLabel(key));
    option.value = key;
    date.append(option);
  }
  date.value = scope;
  date.addEventListener("change", () => { location.hash = "map/" + date.value; });
  const digest = element("a", "论文阅读", "board-digest");
  digest.href = scope === "all" ? "#all" : "#" + scope;
  const locator = paperLocator(papers, scope);
  locator.inert = true;
  controls.append(date, locator, digest, boardReferences());
  header.append(identity, controls);
  const surface = element("section", "", "board-surface");
  surface.setAttribute("aria-label", "AI Agent 研究方向、问题与论文的无限画布");
  const loading = element("p", "正在打开研究画布…", "board-status");
  loading.setAttribute("role", "status");
  surface.append(loading);
  mapWorkspace.replaceChildren(header, surface);
  try {
    const [scene] = await Promise.all([sceneForScope(scope), loadBoardEngine()]);
    if (!surface.isConnected || mapWorkspace.hidden) return;
    loading.remove();
    activeBoard = window.AgentCanvas.mount(surface, {
      scene,
      topicId: topicsById.has(topicId) ? topicId : undefined,
      initialCamera: history.state?.boardCamera,
      onReady() { locator.inert = false; },
      onPaperOpen({date, paperId}) {
        history.replaceState({boardCamera: activeBoard?.getCamera?.()}, "");
        location.hash = [date, paperId, "problem"].join("/");
      },
    });
  } catch (error) {
    if (!surface.isConnected || mapWorkspace.hidden) return;
    console.error("研究画布载入失败", error);
    loading.textContent = "画布加载失败。";
    loading.append(button("重新打开", () => showResearchMap(scope, topicId)));
    surface.replaceChildren(loading);
  }
}
