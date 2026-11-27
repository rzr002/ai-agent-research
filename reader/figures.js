function figureShell(title) {
  const figure = element("figure", "", "review-figure");
  figure.append(element("h4", title));
  return figure;
}

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function renderFlow(block) {
  const figure = figureShell(block.title);
  const list = element("ol", "", "pipeline");
  for (const [index, step] of block.steps.entries()) {
    const item = element("li");
    const marker = svgNode("svg", {width: 32, height: 34, viewBox: "0 0 32 34", "aria-hidden": "true"});
    marker.append(svgNode("circle", {cx: 16, cy: 17, r: 12.5, fill: "#eae5fb", stroke: "#8d75b4"}));
    const number = svgNode("text", {x:16, y:21, fill:"#422c66", "text-anchor":"middle", "font-size":12});
    number.textContent = index + 1;
    marker.append(number);
    const content = element("div");
    const title = element("h5");
    title.append(element("small", step.stage), document.createTextNode(step.title));
    content.append(title, element("p", step.detail));
    item.append(marker, content);
    list.append(item);
  }
  figure.append(list, element("figcaption", block.caption || ""));
  return figure;
}

function renderCharts(block) {
  const {charts} = block;
  const figure = figureShell(block.title || charts[0].label);
  const controls = element("div", "", "chart-tabs");
  const plot = element("div", "", "bar-plot");
  const caption = element("figcaption");
  const nodes = charts.map((chart, index) => button(chart.label, () => draw(index)));
  if (charts.length > 1) {
    controls.append(...nodes);
    figure.append(controls);
  }
  function draw(index) {
    const chart = charts[index];
    nodes.forEach((node, i) => node.setAttribute("aria-pressed", String(i === index)));
    plot.replaceChildren();
    plot.setAttribute("aria-label", chart.label);
    for (const {name, value} of chart.values) {
      const row = element("div", "", "plot-row");
      const graphic = svgNode("svg", {viewBox:"0 0 100 22", preserveAspectRatio:"none", "aria-hidden":"true"});
      graphic.append(svgNode("rect", {width:100, height:22, fill:"#eeeaf4"}));
      for (const tick of [25, 50, 75]) graphic.append(svgNode("line", {x1:tick,x2:tick,y1:0,y2:22,stroke:"#ddd6e6","stroke-width":0.4}));
      graphic.append(svgNode("rect", {x:0,y:3,width:Math.max(0, Math.min(100, value / chart.max * 100)),height:16,fill:"#7655a3"}));
      row.append(element("span", name), graphic, element("strong", value + chart.unit));
      plot.append(row);
    }
    const foot = element("div", "", "plot-row");
    const ticks = element("div", "", "plot-axis");
    for (let i = 0; i <= 4; i++) ticks.append(element("span", (chart.max * i / 4).toLocaleString("zh-CN")));
    foot.append(element("span"), ticks, element("small", chart.unit));
    plot.append(foot);
    caption.textContent = [chart.caption, block.caption].filter(Boolean).join(" ");
  }
  draw(0);
  figure.append(plot, caption);
  return figure;
}

function renderTree(block) {
  const figure = figureShell(block.title);
  // A tidy dendrogram. Use HTML for node labels so long Chinese and English names wrap naturally.
  const graph = element("div", "", "review-tree");
  const nodes = element("div", "", "tree-nodes");
  const edges = svgNode("svg", {"aria-hidden":"true", preserveAspectRatio:"none"});
  const root = element("span", block.root, "tree-node tree-root");
  const connections = [];
  nodes.append(root);
  let nextRow = 1;
  for (const branch of block.branches) {
    const size = Math.max(1, branch.leaves.length);
    const center = element("span", branch.title, "tree-node tree-branch");
    center.style.gridRow = nextRow + " / span " + size;
    nodes.append(center);
    connections.push([root, center]);
    for (const [i, name] of branch.leaves.entries()) {
      const leaf = element("span", name, "tree-node tree-leaf");
      leaf.style.gridRow = String(nextRow + i);
      nodes.append(leaf);
      connections.push([center, leaf]);
    }
    nextRow += size;
  }
  root.style.gridRow = "1 / span " + Math.max(1, nextRow - 1);
  graph.append(edges, nodes);
  figure.append(graph, element("figcaption", block.caption || ""));
  function connect() {
    if (!graph.isConnected) return;
    const base = graph.getBoundingClientRect();
    edges.replaceChildren();
    for (const [parent, child] of connections) {
      const a = parent.getBoundingClientRect(), b = child.getBoundingClientRect();
      const x = a.right - base.left, y = (a.top + a.bottom) / 2 - base.top;
      const endX = b.left - base.left, endY = (b.top + b.bottom) / 2 - base.top;
      const mid = (x + endX) / 2;
      edges.append(svgNode("path", {d:`M${x},${y} C${mid},${y} ${mid},${endY} ${endX},${endY}`,stroke:"#9b87b6",fill:"none","stroke-width":1.8}));
    }
  }
  const observer = new ResizeObserver(connect);
  observer.observe(graph);
  reviewObservers.push(observer);
  return figure;
}

function renderComparison(block) {
  const figure = figureShell(block.title);
  const scroll = element("div", "", "comparison-scroll");
  const table = element("table", "", "review-comparison");
  const head = table.createTHead().insertRow();
  for (const name of block.columns) head.append(element("th", name));
  const body = table.createTBody();
  for (const row of block.rows) {
    const tr = body.insertRow();
    for (const value of row) tr.append(element("td", String(value)));
  }
  scroll.append(table);
  figure.append(scroll, element("figcaption", block.caption || ""));
  return figure;
}

function renderFormula(block) {
  const figure = figureShell(block.title || "把数字代进去");
  figure.classList.add("equation-block");
  const equation = element("div", "", "equation");
  equation.append(mathText(block.expression));
  figure.append(equation);
  const terms = element("dl");
  for (const term of block.symbols || []) {
    const symbol = element("dt");
    symbol.append(mathText(term.symbol));
    terms.append(symbol, element("dd", term.meaning));
  }
  if (terms.children.length) figure.append(terms);
  figure.append(element("p", block.intuition));
  if (block.example) figure.append(element("p", block.example, "worked-example"));
  return figure;
}

// Keep each figure's controls and accessible announcement local to that figure.
function renderSwitchable(block, options, draw) {
  const figure = figureShell(block.title);
  figure.classList.add("review-" + block.type);
  const controls = element("div", "", "chart-tabs");
  const body = element("div");
  body.setAttribute("aria-live", "polite");
  const nodes = options.map((option, i) => button(option.label, () => select(i)));
  function select(i) {
    nodes.forEach((node, j) => node.setAttribute("aria-pressed", String(i === j)));
    body.replaceChildren(draw(options[i]));
  }
  controls.append(...nodes);
  select(0);
  figure.append(controls, body, element("figcaption", block.caption));
  return figure;
}

function renderWaffle(block) {
  return renderSwitchable(block, block.series, series => {
    const content = element("div", "", "sample-grid");
    const total = series.counts.reduce((a,b) => a + b, 0);
    const cols = Math.ceil(Math.sqrt(total));
    const graphic = svgNode("svg", {viewBox: "0 0 " + cols * 12 + " " + Math.ceil(total / cols) * 12, "aria-hidden":"true"});
    const legend = element("div");
    let cell = 0;
    series.counts.forEach((count, group) => {
      legend.append(element("strong", block.outcomes[group] + " " + count + " " + block.unit, "counter counter-" + group));
      for (let i = 0; i < count; i++, cell++) {
        const x = (cell % cols) * 12 + 6, y = Math.floor(cell / cols) * 12 + 6;
        // Different shapes keep the outcome readable without colour.
        graphic.append(group === 0 ? svgNode("circle", {cx:x,cy:y,r:4.6,fill:"#397c74"}) :
          svgNode("rect", {x:x-4,y:y-4,width:8,height:8,rx:1,fill:"#a45c3d"}));
      }
    });
    legend.append(element("p", series.detail));
    content.append(graphic, legend);
    return content;
  });
}

function renderTrace(block) {
  return renderSwitchable(block, block.steps, step => {
    const fragment = document.createDocumentFragment();
    const tracks = element("div", "", "trace-tracks");
    for (const [i, state] of step.states.entries()) {
      const card = element("div", "", "trace-state");
      const title = element("h5", block.tracks[i]);
      const items = element("ul");
      for (const item of state.items) items.append(element("li", item));
      if (!state.items.length) items.append(element("li", "空购物车"));
      card.append(title, items, element("p", state.note));
      tracks.append(card);
    }
    fragment.append(element("p", step.cue, "trace-cue"), tracks);
    return fragment;
  });
}

function mathText(text) {
  const fragment = document.createDocumentFragment();
  for (const part of text.split(/(_[A-Za-z0-9]+)/g)) {
    fragment.append(part.startsWith("_") ? element("sub", part.slice(1)) : document.createTextNode(part));
  }
  return fragment;
}
