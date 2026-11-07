const palette = ["#307cf0", "#df5265", "#209a82", "#a661d5", "#d88423", "#248da9", "#d15593", "#5974d5", "#6c9340", "#b46b43", "#65718b", "#008e98"];
const names = ["Ada", "Leo", "Mia", "Noa", "Sam", "Lina", "Ivo", "Eva", "Niko", "Zoe", "Max", "Tia"];
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const ease = n => n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;
const mix = (a, b, p) => a + (b - a) * p;
const properties = ["clip-path", "opacity", "transition", "will-change"];

function curve(from, to, progress, bend) {
  const p = ease(clamp(progress));
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const arc = Math.min(100, length * 0.22) * bend;
  const c1 = { x: from.x + dx * 0.3 - dy / length * arc, y: from.y + dy * 0.3 + dx / length * arc };
  const c2 = { x: from.x + dx * 0.72 - dy / length * arc, y: from.y + dy * 0.72 + dx / length * arc };
  return {
    x: (1 - p) ** 3 * from.x + 3 * (1 - p) ** 2 * p * c1.x + 3 * (1 - p) * p * p * c2.x + p ** 3 * to.x,
    y: (1 - p) ** 3 * from.y + 3 * (1 - p) ** 2 * p * c1.y + 3 * (1 - p) * p * p * c2.y + p ** 3 * to.y
  };
}

function rectangle(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

function onScreen(element) {
  const rect = element.getBoundingClientRect();
  return rect.width > 3 && rect.height > 3 && rect.bottom > 0 && rect.top < window.innerHeight - 12 && rect.right > 0 && rect.left < window.innerWidth;
}

// Range measurements preserve the real typography and line wrapping while typing.
function textGlyphs(element, bounds) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const result = [];
  const range = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent;
    const segments = typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map(s => ({ text: s.segment, index: s.index }))
      : Array.from(text).reduce((list, character) => { list.push({ text: character, index: list.length ? list[list.length - 1].index + list[list.length - 1].text.length : 0 }); return list; }, []);
    for (const segment of segments) {
      range.setStart(node, segment.index);
      range.setEnd(node, segment.index + segment.text.length);
      const rect = range.getBoundingClientRect();
      if (rect.height > 0 && rect.width > 0) result.push({ x: rect.right - bounds.x, y: rect.top - bounds.y, height: rect.height });
    }
  }
  return result;
}

function perimeter(bounds, progress) {
  const w = bounds.width;
  const h = bounds.height;
  const distance = progress * (w + h) * 2;
  if (distance < w) return { x: bounds.x + distance, y: bounds.y };
  if (distance < w + h) return { x: bounds.x + w, y: bounds.y + distance - w };
  if (distance < 2 * w + h) return { x: bounds.x + 2 * w + h - distance, y: bounds.y + h };
  return { x: bounds.x, y: bounds.y + 2 * (w + h) - distance };
}

function buildTasks(root) {
  const tasks = [];
  const byElement = new Map();
  const add = (selector, kind, start, duration, cursor, parent, extra = {}) => {
    const elements = typeof selector === "string" ? [...root.querySelectorAll(selector)] : [selector];
    return elements.filter(onScreen).map((element, index) => {
      if (byElement.has(element)) return byElement.get(element);
      const task = { id: `build-${tasks.length}`, element, kind: element.dataset.swarm || kind, desired: start + index * 0.018, duration, cursor: cursor + index % 3, dependencies: parent ? [parent.id] : [], priority: extra.priority || 0, ...extra };
      task.bounds = rectangle(element);
      task.visibleBounds = { ...task.bounds, height: Math.min(task.bounds.height, window.innerHeight - task.bounds.y - 16) };
      if (kind === "typeText") task.glyphs = textGlyphs(element, task.bounds);
      tasks.push(task);
      byElement.set(element, task);
      return task;
    });
  };
  const shell = add(".portfolio-content", "drawRectangle", 0.065, 0.20, 0, null, { priority: 10 })[0];
  const card = add(".hero-card", "drawRectangle", 0.14, 0.19, 1, null, { priority: 9 })[0];
  const avatar = add(".avatar-wrap", "drawRectangle", 0.33, 0.10, 4, card, { priority: 8 })[0];
  add(".avatar", "revealImage", 0.49, 0.17, 1, avatar, { priority: 6 });
  add(".profile-name", "typeText", 0.26, 0.23, 2, shell, { priority: 9 });
  add(".profile-occupation", "typeText", 0.38, 0.16, 3, shell, { priority: 8 });
  add(".profile-location", "typeText", 0.40, 0.085, 6, shell, { priority: 5 });
  add(".profile-intro", "typeText", 0.48, 0.25, 3, shell, { priority: 7 });
  add(".language-switcher", "drawRectangle", 0.12, 0.12, 6, null, { priority: 7 });
  const nav = add(".desktop-tabs", "drawBorder", 0.16, 0.17, 5, null, { priority: 8 })[0];
  for (const selector of [".desktop-tabs > .tab-item", ".highlight-row > .pill", ".mobile-hero-cta > a"]) {
    let master;
    [...root.querySelectorAll(selector)].filter(onScreen).forEach((element, i) => {
      const parent = selector.includes("desktop-tabs") ? nav : shell;
      const task = add(element, i ? "duplicateElement" : "drawRectangle", 0.48 + i * 0.022, 0.08, 5 + i % 4, parent, { master, priority: 4 })[0];
      if (!master) master = task;
      else task.dependencies.push(master.id);
    });
  }
  add(".hero-card-actions > a, .email-chip", "drawRectangle", 0.58, 0.11, 7, card, { priority: 5 });
  add(".citation-chip", "revealComponent", 0.64, 0.09, 8, nav, { priority: 3 });
  add(".pub-section-title", "typeText", 0.68, 0.11, 9, shell, { priority: 3 });
  add(".pub-card", "revealComponent", 0.73, 0.14, 8, shell, { priority: 2 });
  return tasks;
}

export function scheduleSwarmTasks(tasks, cursorCount) {
  const pending = [...tasks];
  const done = new Map();
  const available = Array(cursorCount).fill(0);
  while (pending.length) {
    const ready = pending.filter(task => task.dependencies.every(id => done.has(id)))
      .sort((a, b) => b.priority - a.priority || a.desired - b.desired);
    if (!ready.length) throw new Error("Invalid swarm task dependencies");
    const task = ready[0];
    pending.splice(pending.indexOf(task), 1);
    const dependencyEnd = Math.max(0, ...task.dependencies.map(id => done.get(id).end));
    const wanted = Math.max(task.desired, dependencyEnd + 0.012);
    const preferred = task.cursor % cursorCount;
    const firstAvailable = available.indexOf(Math.min(...available));
    task.actor = available[preferred] <= wanted + 0.05 ? preferred : firstAvailable;
    task.start = Math.max(wanted, available[task.actor]);
    task.end = task.start + task.duration;
    available[task.actor] = task.end + 0.008;
    done.set(task.id, task);
  }
  const end = Math.max(...tasks.map(task => task.end), 0.88);
  const scale = 0.91 / end;
  for (const task of tasks) { task.start *= scale; task.end *= scale; }
  return tasks;
}

export class SwarmController {
  constructor(root, config, callbacks) {
    this.root = root;
    this.config = config;
    this.callbacks = callbacks;
    this.duration = clamp(config.duration, 3000, 5000);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.mobile = this.width <= 768;
    this.count = Math.round(clamp(this.mobile ? config.mobileCursorCount : config.cursorCount, 2, 12));
    this.saved = new Map();
    this.hadStyle = new Map();
    this.finished = false;
    this.frame = null;
    this.cancel = () => this.finish();
    this.onScroll = () => {
      if (Math.abs(window.scrollX - this.scrollX) > 1 || Math.abs(window.scrollY - this.scrollY) > 1) this.finish();
    };
    this.onKey = event => { if (event.key === "Escape" || event.key === "Tab") this.finish(); };
    this.onVisibility = () => { if (document.hidden) this.finish(); };
  }

  start() {
    // Finish the site's entry transitions before measuring; never restart them.
    for (const animation of this.root.getAnimations({ subtree: true })) {
      if (animation.effect?.getTiming().iterations !== Infinity) {
        try { animation.finish(); } catch { /* an unloaded effect has no finish time */ }
      }
    }
    this.tasks = scheduleSwarmTasks(buildTasks(this.root), this.count);
    if (!this.tasks.length) { this.finish(); return; }
    for (const task of this.tasks) {
      this.hadStyle.set(task.element, task.element.hasAttribute("style"));
      this.saved.set(task.element, properties.map(property => [property, task.element.style.getPropertyValue(property), task.element.style.getPropertyPriority(property)]));
      task.element.style.setProperty("transition", "none", "important");
      task.element.style.setProperty("will-change", "clip-path");
      task.element.style.setProperty("clip-path", "inset(0 100% 100% 0)", "important");
      task.element.style.setProperty("opacity", "0", "important");
    }
    this.root.setAttribute("data-swarm-building", "");
    this.scrollX = window.scrollX;
    this.scrollY = window.scrollY;
    this.actors = Array.from({ length: this.count }, (_, i) => ({ id: i, color: palette[i], name: names[i], tasks: this.tasks.filter(task => task.actor === i).sort((a, b) => a.start - b.start) }));
    this.root.addEventListener("pointerdown", this.cancel, { capture: true });
    window.addEventListener("resize", this.cancel, { passive: true });
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("keydown", this.onKey);
    document.addEventListener("visibilitychange", this.onVisibility);
    const panel = this.tasks.find(task => task.element.matches(".portfolio-content"));
    if (panel && typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(() => {
        const rect = panel.element.getBoundingClientRect();
        if (Math.abs(rect.width - panel.bounds.width) > 2) { this.finish(); return; }
        if (Math.abs(rect.height - panel.bounds.height) > 1) {
          // Late-loading data below the fold can change page height without resizing the viewport.
          for (const task of this.tasks) {
            task.bounds = rectangle(task.element);
            task.visibleBounds = { ...task.bounds, height: Math.max(1, Math.min(task.bounds.height, this.height - task.bounds.y - 16)) };
            if (task.kind === "typeText") task.glyphs = textGlyphs(task.element, task.bounds);
          }
        }
      });
      this.observer.observe(panel.element);
    }
    this.callbacks.ready();
    this.started = performance.now();
    this.watchdog = setTimeout(this.cancel, this.duration + 500);
    this.tick(this.started);
  }

  anchor(task) {
    const box = task.bounds;
    const glyph = task.glyphs?.[0];
    if (glyph) return { x: box.x + Math.max(0, glyph.x - 10), y: box.y + glyph.y + glyph.height / 2 };
    if (task.master) return { x: task.master.bounds.x + 8, y: task.master.bounds.y + 8 };
    return { x: box.x, y: box.y };
  }

  taskPoint(task, progress) {
    const box = task.visibleBounds;
    if (task.kind === "typeText" && task.glyphs?.length) {
      const glyph = task.glyphs[Math.max(0, Math.ceil(progress * task.glyphs.length) - 1)];
      return { x: box.x + glyph.x + 3, y: box.y + glyph.y + glyph.height / 2 };
    }
    if (task.kind === "drawBorder") return perimeter(box, progress);
    if (task.kind === "drawLine") return { x: box.x + box.width * progress, y: box.y + box.height };
    if (task.kind === "revealImage") return { x: box.x + box.width, y: box.y + box.height * progress };
    if (task.master) return curve(this.anchor(task), { x: box.x + 8, y: box.y + 8 }, progress, -0.25);
    return { x: box.x + box.width * progress, y: box.y + box.height * progress };
  }

  restore(element) {
    const saved = this.saved.get(element);
    if (!saved) return;
    for (const [property, value, priority] of saved) {
      if (value) element.style.setProperty(property, value, priority);
      else element.style.removeProperty(property);
    }
    if (!element.style.length && !this.hadStyle.get(element)) element.removeAttribute("style");
  }

  reveal(task, progress) {
    const element = task.element;
    if (progress <= 0) return;
    if (progress >= 1) { if (!task.restored) { this.restore(element); task.restored = true; } return; }
    element.style.setProperty("opacity", "1", "important");
    let clip;
    if (task.kind === "typeText" && task.glyphs?.length) {
      const glyph = task.glyphs[Math.max(0, Math.ceil(progress * task.glyphs.length) - 1)];
      const y = Math.max(0, glyph.y - 2);
      const bottom = glyph.y + glyph.height + 2;
      const x = Math.min(task.bounds.width, glyph.x + 2);
      clip = `polygon(0 0,100% 0,100% ${y}px,${x}px ${y}px,${x}px ${bottom}px,0 ${bottom}px)`;
    } else if (task.kind === "revealImage" || task.kind === "revealComponent") {
      clip = `inset(0 0 ${100 * (1 - progress)}% 0)`;
    } else {
      clip = `inset(0 ${task.bounds.width * (1 - progress)}px ${Math.max(0, task.bounds.height - task.visibleBounds.height * progress)}px 0)`;
    }
    element.style.setProperty("clip-path", clip, "important");
  }

  tick(now) {
    if (this.finished) return;
    try {
      const time = clamp((now - this.started) / this.duration);
      const visuals = [];
      for (const task of this.tasks) {
        const local = clamp((time - task.start) / (task.end - task.start));
        const progress = clamp((local - 0.20) / 0.74);
        this.reveal(task, progress);
        if (time >= task.start && time < task.end && local > 0.18) {
          const color = palette[task.actor];
          const rect = task.visibleBounds;
          const point = this.taskPoint(task, progress);
          const isText = task.kind === "typeText";
          let bounds = { ...rect, width: Math.max(1, rect.width * progress), height: Math.max(1, rect.height * progress) };
          if (isText || task.kind === "drawBorder" || task.kind === "drawLine") bounds = rect;
          if (task.kind === "revealImage" || task.kind === "revealComponent") bounds = { ...rect, height: Math.max(1, rect.height * progress) };
          if (task.master) bounds = { x: mix(task.master.bounds.x, rect.x, ease(progress)), y: mix(task.master.bounds.y, rect.y, ease(progress)), width: mix(task.master.bounds.width, rect.width, ease(progress)), height: mix(task.master.bounds.height, rect.height, ease(progress)) };
          visuals.push({ id: task.id, kind: task.kind, color, progress, bounds, point, caret: isText, dimensions: !isText && rect.width > 70 && rect.height > 25, guide: !this.mobile && (task.master || isText), perimeter: 2 * (rect.width + rect.height) });
        }
      }
      const center = { x: this.width * 0.5, y: Math.min(this.height * 0.37, 300) };
      const cursors = this.actors.map(actor => {
        const first = actor.tasks[0];
        const current = actor.tasks.find(task => time >= task.start && time < task.end);
        const previous = [...actor.tasks].reverse().find(task => task.end <= time);
        const next = actor.tasks.find(task => task.start > time);
        const angle = actor.id * Math.PI * 2 / this.count;
        const gathered = { x: center.x + Math.cos(angle) * (this.mobile ? 32 : 75), y: center.y + Math.sin(angle) * (this.mobile ? 26 : 46) };
        const spawn = { x: actor.id % 2 ? this.width + 30 : -30, y: this.height * ((actor.id + 1) / (this.count + 1)) };
        let point = gathered;
        let mode = "pointer";
        if (time < 0.07) point = curve(spawn, gathered, time / 0.07, actor.id % 2 ? 1 : -1);
        else if (current) {
          const local = clamp((time - current.start) / (current.end - current.start));
          const progress = clamp((local - 0.20) / 0.74);
          const from = previous ? this.taskPoint(previous, 1) : gathered;
          point = local < 0.20 ? curve(from, this.anchor(current), local / 0.20, actor.id % 2 ? 1 : -1) : this.taskPoint(current, progress);
          mode = local < 0.18 ? "pointer" : current.kind === "typeText" ? "text" : current.kind === "drawBorder" || current.kind === "drawLine" ? "pen" : "crosshair";
        } else if (previous) {
          point = this.taskPoint(previous, 1);
          if (next) point = curve(point, this.anchor(next), clamp((time - previous.end) / Math.max(0.01, next.start - previous.end)) * 0.85, 0.4);
        } else if (first && time > 0.07) {
          point = curve(gathered, this.anchor(first), clamp((time - 0.07) / Math.max(0.01, first.start - 0.07)), 0.6);
        }
        if (time > 0.92) point = curve(point, { x: actor.id % 2 ? this.width + 60 : -60, y: -60 + actor.id * 8 }, (time - 0.92) / 0.08, 0.7);
        return { id: actor.id, name: actor.name, color: actor.color, x: point.x, y: point.y, mode, opacity: clamp(time / 0.025) * clamp((1 - time) / 0.035), label: !this.mobile || actor.id < 2 };
      });
      this.callbacks.frame({ cursors, visuals, width: this.width, height: this.height, progress: time });
      if (time >= 1) this.finish();
      else this.frame = requestAnimationFrame(timestamp => this.tick(timestamp));
    } catch { this.finish(); }
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.watchdog);
    for (const element of this.saved.keys()) this.restore(element);
    this.root.classList.remove("swarm-building", "swarm-preparing");
    this.root.removeAttribute("data-swarm-building");
    this.root.removeEventListener("pointerdown", this.cancel, { capture: true });
    window.removeEventListener("resize", this.cancel);
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("keydown", this.onKey);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.observer?.disconnect();
    this.callbacks.finish();
  }
}
