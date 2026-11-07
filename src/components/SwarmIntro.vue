<template>
  <Teleport to="body">
    <div v-if="active" class="swarm-overlay" aria-hidden="true" :data-progress="Math.round(scene.progress * 100)">
      <svg class="swarm-stage" :viewBox="`0 0 ${scene.width} ${scene.height}`" xmlns="http://www.w3.org/2000/svg">
        <g v-if="scene.width > 768" class="swarm-rulers">
          <path :d="`M22 0 V${scene.height} M0 22 H${scene.width}`" />
          <g v-for="x in rulerX" :key="`x-${x}`"><path :d="`M${x} 16 V22`" /><text :x="x + 4" y="12">{{ x }}</text></g>
          <g v-for="y in rulerY" :key="`y-${y}`"><path :d="`M16 ${y} H22`" /><text :transform="`translate(12 ${y - 4}) rotate(-90)`">{{ y }}</text></g>
        </g>
        <g v-for="visual in guides" :key="`guide-${visual.id}`" class="swarm-guide" :stroke="visual.color">
          <line :x1="visual.bounds.x" y1="22" :x2="visual.bounds.x" :y2="scene.height" />
          <line x1="22" :y1="visual.bounds.y" :x2="scene.width" :y2="visual.bounds.y" />
        </g>
        <g v-for="visual in scene.visuals" :key="visual.id" :stroke="visual.color" :data-operation="visual.kind" class="swarm-construction">
          <template v-if="visual.kind === 'drawLine'"><line :x1="visual.bounds.x" :y1="visual.bounds.y + visual.bounds.height" :x2="visual.point.x" :y2="visual.point.y" /></template>
          <template v-else>
            <rect :x="visual.bounds.x" :y="visual.bounds.y" :width="visual.bounds.width" :height="visual.bounds.height" :stroke-dasharray="visual.kind === 'drawBorder' ? visual.perimeter : undefined" :stroke-dashoffset="visual.kind === 'drawBorder' ? visual.perimeter * (1 - visual.progress) : undefined" />
            <rect v-for="(handle, i) in handles(visual.bounds)" :key="i" :x="handle.x - 2.5" :y="handle.y - 2.5" width="5" height="5" fill="white" />
          </template>
          <g v-if="visual.dimensions" :transform="`translate(${badge(visual).x} ${badge(visual).y})`" stroke="none">
            <rect width="76" height="19" rx="2" :fill="visual.color" />
            <text x="38" y="13" class="swarm-dimension">{{ Math.round(visual.bounds.width) }} × {{ Math.round(visual.bounds.height) }}</text>
          </g>
          <line v-if="visual.caret" :x1="visual.point.x - 3" :x2="visual.point.x - 3" :y1="visual.point.y - 12" :y2="visual.point.y + 12" stroke-width="2" />
          <line v-if="visual.kind === 'revealImage'" :x1="visual.bounds.x" :x2="visual.bounds.x + visual.bounds.width" :y1="visual.point.y" :y2="visual.point.y" />
        </g>
        <g v-for="cursor in scene.cursors" :key="cursor.id" :transform="`translate(${cursor.x} ${cursor.y})`" :opacity="cursor.opacity" :color="cursor.color" class="swarm-cursor">
          <path v-if="cursor.mode === 'pointer'" d="M1 1 2 20 7 15 11 23 15 21 11 13 18 12Z" fill="currentColor" stroke="white" stroke-width="1.6" stroke-linejoin="round" />
          <g v-else-if="cursor.mode === 'text'" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M0 -9V9M-4 -9H4M-4 9H4" /></g>
          <path v-else-if="cursor.mode === 'pen'" d="M0 0 4 16 8 8 16 4Z" fill="currentColor" stroke="white" stroke-width="1.4" />
          <g v-else stroke="currentColor" stroke-width="1.6"><path d="M-8 0H8M0 -8V8" /><rect x="-2" y="-2" width="4" height="4" fill="white" /></g>
          <g v-if="cursor.label" transform="translate(14 20)"><rect width="39" height="19" rx="3" fill="currentColor" /><text x="7" y="13" fill="white" class="swarm-name">{{ cursor.name }}</text></g>
        </g>
      </svg>
    </div>
    <div v-if="config.enabled && !reducedMotion" class="swarm-controls">
      <button v-if="active" type="button" class="swarm-skip" @click="skip"><SkipForward :size="15" aria-hidden="true" />{{ language === 'sk' ? 'Preskočiť' : 'Skip' }}</button>
      <button v-else ref="replayButton" type="button" class="swarm-replay" :aria-label="language === 'sk' ? 'Zopakovať stavbu stránky' : 'Replay page construction'" :title="language === 'sk' ? 'Zopakovať stavbu stránky' : 'Replay page construction'" @click="play(true)"><RotateCcw :size="18" aria-hidden="true" /></button>
    </div>
  </Teleport>
</template>

<script>
import { RotateCcw, SkipForward } from "@lucide/vue";
import { swarmConfig } from "../utils/swarm/config";
import { SwarmController } from "../utils/swarm/controller";

const blankScene = () => ({ width: window.innerWidth, height: window.innerHeight, progress: 0, cursors: [], visuals: [] });

export default {
  name: "SwarmIntro",
  components: { RotateCcw, SkipForward },
  props: {
    getRoot: { type: Function, required: true },
    initialPlay: { type: Boolean, default: false },
    language: { type: String, default: "en" }
  },
  emits: ["ready"],
  data() { return { active: this.initialPlay, reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches, scene: blankScene(), config: swarmConfig }; },
  computed: {
    rulerX() { return Array.from({ length: Math.floor(this.scene.width / 100) }, (_, i) => (i + 1) * 100); },
    rulerY() { return Array.from({ length: Math.floor(this.scene.height / 100) }, (_, i) => (i + 1) * 100); },
    guides() { return this.scene.visuals.filter(visual => visual.guide).slice(0, 3); }
  },
  mounted() {
    this.motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.motionChanged = event => { this.reducedMotion = event.matches; if (event.matches) this.skip(); };
    this.motionQuery.addEventListener("change", this.motionChanged);
    if (this.initialPlay) this.play();
    else this.$emit("ready");
  },
  beforeUnmount() { this.skip(); this.motionQuery?.removeEventListener("change", this.motionChanged); },
  methods: {
    async play(replay = false) {
      if (this.reducedMotion || !this.config.enabled) { this.skip(); return; }
      this.controller?.finish();
      this.controller = null;
      const generation = (this.generation || 0) + 1;
      this.generation = generation;
      await this.$nextTick();
      const root = this.getRoot();
      if (!root) { this.$emit("ready"); return; }
      if (replay) window.scrollTo({ top: 0, behavior: "instant" });
      this.active = true;
      this.scene = blankScene();
      root.classList.add("swarm-preparing");
      try {
        const imagesReady = [...root.querySelectorAll(".hero img")].map(image => image.decode().catch(() => {}));
        await Promise.race([Promise.all([document.fonts?.ready || Promise.resolve(), ...imagesReady]), new Promise(resolve => setTimeout(resolve, 650))]);
        await this.$nextTick();
        if (this.generation !== generation) return;
        this.controller = new SwarmController(root, this.config, {
          ready: () => { root.classList.remove("swarm-preparing"); this.$emit("ready"); },
          frame: scene => { this.scene = scene; },
          finish: () => { this.active = false; this.scene = blankScene(); this.$emit("ready"); }
        });
        this.controller.start();
        try { window.sessionStorage.setItem(this.config.sessionKey, "1"); } catch { /* storage may be unavailable */ }
      } catch { this.skip(); }
    },
    skip() {
      if (this.active) {
        try { window.sessionStorage.setItem(this.config.sessionKey, "1"); } catch { /* storage may be unavailable */ }
      }
      this.generation = (this.generation || 0) + 1;
      this.controller?.finish();
      this.controller = null;
      this.getRoot()?.classList.remove("swarm-preparing", "swarm-building");
      this.getRoot()?.removeAttribute("data-swarm-building");
      this.active = false;
      this.scene = blankScene();
      this.$emit("ready");
    },
    handles(rect) { return [{ x: rect.x, y: rect.y }, { x: rect.x + rect.width, y: rect.y }, { x: rect.x, y: rect.y + rect.height }, { x: rect.x + rect.width, y: rect.y + rect.height }]; },
    badge(visual) { return { x: Math.max(25, Math.min(this.scene.width - 83, visual.bounds.x + visual.bounds.width - 76)), y: Math.max(25, Math.min(this.scene.height - 55, visual.bounds.y + visual.bounds.height + 7)) }; }
  }
};
</script>

<style scoped>
.swarm-overlay { position: fixed; inset: 0; z-index: 1000; pointer-events: none; overflow: hidden; }
.swarm-stage { display: block; width: 100%; height: 100%; overflow: hidden; }
.swarm-rulers { stroke: #a4b6c9; stroke-width: .7; fill: #637b95; }
.swarm-rulers text { stroke: none; font: 9px Consolas, monospace; }
.swarm-guide { stroke-width: .8; stroke-dasharray: 3 4; opacity: .48; }
.swarm-construction { fill: none; stroke-width: 1; }
.swarm-dimension { fill: white; font: 600 10px Consolas, monospace; }
.swarm-cursor { filter: drop-shadow(0 1px 1px #18325135); }
.swarm-name { font: 600 10px "Segoe UI", sans-serif; }
.swarm-controls { position: fixed; right: 20px; bottom: 18px; z-index: 1001; display: flex; gap: 8px; }
.swarm-controls button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 38px; border: 1px solid #bbccdc; border-radius: 6px; background: #fffffff0; color: #254e76; box-shadow: 0 3px 15px #173e6012; cursor: pointer; font: 600 12px "Segoe UI", sans-serif; }
.swarm-skip { padding: 0 12px; }
.swarm-replay { width: 38px; padding: 0; opacity: .75; }
.swarm-replay:hover { opacity: 1; }
.swarm-controls button:focus-visible { outline: 3px solid #267dc5; outline-offset: 3px; }
@media (max-width: 768px) { .swarm-controls { right: 12px; bottom: 12px; } .swarm-name { font-size: 10px; } }
</style>
