import React from 'react';
import {createRoot} from 'react-dom/client';
import {Excalidraw, getCommonBounds, viewportCoordsToSceneCoords} from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import './board.css';

const nodeKinds = new Set(['root', 'branch', 'topic', 'paper', 'pending']);

function mount(container, {scene, onPaperOpen, topicId, initialCamera, onReady}) {
  const root = createRoot(container);
  const elements = scene.elements.filter(e => !e.isDeleted && e.customData?.kind !== 'reference')
    .map(e => e.link ? {...e, link: null} : e);
  const nodes = elements.filter(e => nodeKinds.has(e.customData?.kind) && e.type !== 'line');
  const events = new AbortController();
  const capture = {capture: true, signal: events.signal};
  let api, disposed = false, initialized = false, firstFrame, secondFrame;
  let start = null;
  const pointers = new Set();

  function cameraFor(targets, maxZoom = 1.35) {
    if (!targets.length) return null;
    const [left, top, right, bottom] = getCommonBounds(targets);
    const {width, height} = container.getBoundingClientRect();
    if (!width || !height) return;
    const marginX = width < 600 ? 22 : 64;
    const marginY = height < 500 ? 44 : 74;
    const z = Math.max(.05, Math.min(maxZoom, (width - 2 * marginX) / Math.max(1, right - left),
      (height - 2 * marginY) / Math.max(1, bottom - top)));
    return {zoom:{value:z}, scrollX: width / (2 * z) - (left + right) / 2,
      scrollY: height / (2 * z) - (top + bottom) / 2};
  }
  function frame(targets, maxZoom) {
    const camera = cameraFor(targets, maxZoom);
    if (api && camera) api.updateScene({appState:camera});
  }

  const directionNodes = nodes.filter(e => ['root', 'branch', 'pending'].includes(e.customData.kind));
  function overview() { frame(directionNodes, 1.15); }
  function defaultView() {
    const all = cameraFor(nodes, 1);
    const directions = cameraFor(directionNodes, 1.15);
    if (all && directions && all.zoom.value >= .55 && all.zoom.value >= .75 * directions.zoom.value) fit();
    else overview();
  }
  function fit() { frame(nodes, 1); }
  function focusBranch(id) {
    const branch = nodes.filter(e => e.customData.branchId === id);
    const camera = cameraFor(branch);
    frame(camera && camera.zoom.value >= .65 ? branch : branch.filter(e => e.customData.kind !== 'paper'));
  }
  function focusTopic(id) {
    const topic = nodes.filter(e => e.customData.kind === 'topic' && e.customData.topicId === id);
    if (!topic.length) return;
    const papers = nodes.filter(e => e.customData.kind === 'paper' && e.customData.topicId === id);
    const union = [...topic, ...papers];
    // Keep the question legible even if a topic has years of archived papers.
    frame(cameraFor(union)?.zoom.value >= .65 ? union : topic, 1.45);
  }
  function focusPaper(date, paperId) {
    const paper = nodes.filter(e => e.customData.kind === 'paper' && e.customData.date === date && e.customData.paperId === paperId);
    if (!paper.length) return;
    const topic = nodes.filter(e => e.customData.kind === 'topic' && e.customData.topicId === paper[0].customData.topicId);
    frame(container.clientWidth > 700 ? [...paper, ...topic] : paper, 1.4);
  }
  function nodeAt(event) {
    if (!api || event.target.tagName !== 'CANVAS') return;
    const {x, y} = viewportCoordsToSceneCoords(event, api.getAppState());
    return nodes.findLast(e => x >= e.x && x <= e.x + e.width && y >= e.y && y <= e.y + e.height)?.customData;
  }
  container.addEventListener('pointerdown', event => {
    pointers.add(event.pointerId);
    start = pointers.size === 1 && event.button === 0 && event.target.tagName === 'CANVAS'
      ? {x:event.clientX, y:event.clientY, node:nodeAt(event), dragged:false} : null;
  }, capture);
  container.addEventListener('pointermove', event => {
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) start.dragged = true;
    if (event.pointerType === 'mouse') container.classList.toggle('board-pointing', !event.buttons && !!nodeAt(event));
  }, capture);
  window.addEventListener('pointercancel', event => { pointers.delete(event.pointerId); start = null; }, capture);
  window.addEventListener('pointerup', event => {
    const click = start;
    start = null;
    pointers.delete(event.pointerId);
    if (!click || click.dragged || !click.node || !container.contains(event.target) ||
      Math.hypot(event.clientX - click.x, event.clientY - click.y) > 5) return;
    const node = click.node;
    if (node.kind === 'paper') onPaperOpen?.({date:node.date, paperId:node.paperId});
    else if (node.kind === 'topic') focusTopic(node.topicId);
    else if (node.kind === 'branch') focusBranch(node.branchId);
    else if (node.kind === 'pending') frame(nodes.filter(e => e.customData.kind === 'pending' || e.customData.branchId === ''));
    else overview();
  }, capture);
  window.addEventListener('blur', () => { pointers.clear(); start = null; }, {signal: events.signal});

  function initialize() {
    if (!api || disposed || initialized || !api.getSceneElements().length || !container.clientHeight) return;
    initialized = true;
    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        if (disposed) return;
        if (initialCamera && [initialCamera.scrollX, initialCamera.scrollY, initialCamera.zoom].every(Number.isFinite) && initialCamera.zoom > 0) {
          api.updateScene({appState:{scrollX:initialCamera.scrollX, scrollY:initialCamera.scrollY, zoom:{value:initialCamera.zoom}}});
        } else if (topicId && nodes.some(e => e.customData.topicId === topicId)) focusTopic(topicId);
        else defaultView();
        onReady?.();
      });
    });
  }
  const observer = new ResizeObserver(initialize);
  observer.observe(container);
  container.classList.add('agent-excalidraw');
  root.render(<><Excalidraw key="agent-map" excalidrawAPI={instance => { api = instance; initialize(); }}
    initialData={{elements, files:scene.files || {}, appState:{...scene.appState, viewBackgroundColor:'transparent'}, scrollToContent:false}}
    viewModeEnabled zenModeEnabled theme="light" langCode="zh-CN" detectScroll={true} handleKeyboardGlobally={false}
    onChange={initialize} onScrollChange={(x, y, {value: z}) => {
      let step = 22 * z;
      while (step < 17) step *= 2;
      while (step > 38) step /= 2;
      container.style.setProperty('--board-step', `${step}px`);
      container.style.setProperty('--board-origin', `${(x * z) % step}px ${(y * z) % step}px`);
    }} onLinkOpen={(_element, event) => event.preventDefault()}
    UIOptions={{canvasActions:{changeViewBackgroundColor:false,clearCanvas:false,loadScene:false,saveToActiveFile:false,
      export:false,saveAsImage:false,toggleTheme:false}, tools:{image:false}}}>
  </Excalidraw>
    <div className="board-frame-controls" role="group" aria-label="画布视图">
      <button type="button" onClick={overview} title="聚焦六个研究方向">方向总览</button>
      <button type="button" onClick={fit} title="显示全部问题和论文">适应全图</button>
    </div>
  </>);
  return {focusTopic, focusPaper, focusBranch, fit, focusOverview:overview,
    getCamera() {
      if (!api) return null;
      const {scrollX, scrollY, zoom} = api.getAppState();
      return {scrollX, scrollY, zoom:zoom.value};
    }, dispose() {
    disposed = true;
    cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame);
    events.abort(); observer.disconnect(); root.unmount();
    container.classList.remove('agent-excalidraw', 'board-pointing');
  }};
}

window.AgentCanvas = {mount};
