<template>
  <div ref="window" class="preview-window" :class="{ 'preview-live': active, 'preview-mobile': mode === 'mobile' }">
    <div class="preview-toolbar">
      <span class="preview-address"><span v-if="canEmbed" class="preview-dot" :class="{ 'is-live': active && status === 'ready' }"></span><LockKeyhole v-else-if="project.access === 'protected' || project.access === 'private'" :size="13" aria-hidden="true" /><Images v-else :size="13" aria-hidden="true" /><span>{{ canEmbed ? hostname : copy.screenshot }}</span></span>
      <div v-if="canEmbed" class="preview-modes" role="group" :aria-label="copy.device">
        <button v-for="device in ['desktop', 'mobile']" :key="device" type="button" :aria-pressed="mode === device" :aria-label="copy[device]" :title="copy[device]" @click="mode = device"><component :is="device === 'desktop' ? 'Monitor' : 'Smartphone'" :size="15" aria-hidden="true" /></button>
      </div>
      <div class="preview-tools">
        <button v-if="canEmbed && !active" type="button" class="preview-start" @click="$emit('activate')"><Play :size="13" aria-hidden="true" />{{ copy.start }}</button>
        <template v-if="active">
          <button type="button" :aria-label="copy.reload" :title="copy.reload" @click="reload"><RotateCw :size="15" aria-hidden="true" /></button>
          <button type="button" :aria-label="copy.stop" :title="copy.stop" @click="$emit('stop')"><Square :size="13" aria-hidden="true" /></button>
          <button type="button" :disabled="!fullscreenSupported" :aria-label="expanded ? copy.reduce : copy.expand" :title="expanded ? copy.reduce : copy.expand" @click="toggleFullscreen"><component :is="expanded ? 'Minimize2' : 'Maximize2'" :size="15" aria-hidden="true" /></button>
        </template>
        <button v-else type="button" :aria-label="copy.photos" :title="copy.photos" @click="$emit('photos', $event)"><Maximize2 :size="15" aria-hidden="true" /></button>
        <a v-if="canEmbed" :href="project.url" target="_blank" rel="noopener noreferrer" :aria-label="copy.external" :title="copy.external" @click="$emit('external')"><ExternalLink :size="15" aria-hidden="true" /></a>
      </div>
    </div>
    <div ref="stage" class="preview-stage">
      <div v-if="active && canEmbed && reachable && status !== 'failed'" class="preview-frame-surface" :style="{ width: `${frameWidth * scale}px` }">
        <iframe
          :key="revision"
          :src="project.url"
          :title="`${name} - ${copy.live}`"
          :style="{ width: `${frameWidth}px`, height: `${Math.ceil(stageHeight / scale)}px`, transform: `scale(${scale})` }"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
          allow="fullscreen"
          referrerpolicy="no-referrer"
          allowfullscreen
          @load="loaded"
          @error="failed"
        ></iframe>
      </div>
      <button v-else type="button" class="preview-image" :aria-label="`${copy.photos}: ${name}`" @click="$emit('photos', $event)">
        <img v-if="image" :src="image" :alt="`${name} - ${copy.screenshot}`" loading="lazy" width="760" height="475" />
        <span v-else class="preview-neutral"><Globe :size="42" :stroke-width="1.4" aria-hidden="true" /><span>{{ name }}</span></span>
        <span v-if="project.archived" class="preview-archive">{{ copy.archive }}</span>
        <span class="preview-image-icon"><Images :size="17" aria-hidden="true" /></span>
      </button>
      <div v-if="active && status === 'loading'" class="preview-loading" role="status"><LoaderCircle :size="17" class="preview-spinner" aria-hidden="true" />{{ copy.loading }}</div>
      <div v-if="active && status === 'failed'" class="preview-failure" role="status"><span>{{ copy.failed }}</span><a :href="project.url" target="_blank" rel="noopener noreferrer" @click="$emit('external')">{{ copy.external }}<ExternalLink :size="14" aria-hidden="true" /></a></div>
    </div>
  </div>
</template>

<script>
import { ExternalLink, Globe, Images, LoaderCircle, LockKeyhole, Maximize2, Minimize2, Monitor, Play, RotateCw, Smartphone, Square } from "@lucide/vue";

const translations = {
  en: { screenshot: "Screenshot", live: "Live preview", start: "Try live", device: "Preview device", desktop: "Desktop preview", mobile: "Mobile preview", reload: "Restart preview", stop: "Stop preview", expand: "Full-screen preview", reduce: "Exit full screen", external: "Open in new tab", photos: "View screenshots", archive: "Archive", loading: "Loading preview", failed: "Preview unavailable" },
  sk: { screenshot: "Screenshot", live: "Živý náhľad", start: "Vyskúšať", device: "Zariadenie náhľadu", desktop: "Desktopový náhľad", mobile: "Mobilný náhľad", reload: "Reštartovať náhľad", stop: "Zastaviť náhľad", expand: "Náhľad na celú obrazovku", reduce: "Zavrieť celú obrazovku", external: "Otvoriť na novej karte", photos: "Zobraziť screenshoty", archive: "Archív", loading: "Načítavam náhľad", failed: "Náhľad nie je dostupný" }
};

export default {
  name: "ProjectLivePreview",
  components: { ExternalLink, Globe, Images, LoaderCircle, LockKeyhole, Maximize2, Minimize2, Monitor, Play, RotateCw, Smartphone, Square },
  props: {
    project: { type: Object, required: true },
    image: { type: String, default: "" },
    language: { type: String, default: "en" },
    active: { type: Boolean, default: false }
  },
  emits: ["activate", "stop", "photos", "external"],
  data() {
    return { mode: "desktop", status: "idle", reachable: false, revision: 0, stageWidth: 560, stageHeight: 360, expanded: false, fullscreenSupported: false, observer: null, loadTimer: null, availabilityController: null };
  },
  computed: {
    copy() { return translations[this.language] || translations.en; },
    name() { return this.project.name[this.language] || this.project.name.en; },
    canEmbed() { return this.project.access === "public" && Boolean(this.project.url) && new URL(this.project.url).protocol === "https:"; },
    hostname() { return this.project.url ? new URL(this.project.url).hostname.replace(/^www\./, "") : ""; },
    frameWidth() { return this.mode === "desktop" ? 1120 : 390; },
    scale() { return Math.min(this.stageWidth / this.frameWidth, 1); }
  },
  watch: {
    active(value) {
      clearTimeout(this.loadTimer);
      if (value && this.canEmbed) this.beginLoad();
      else {
        this.availabilityController?.abort();
        this.reachable = false;
        this.status = "idle";
        if (document.fullscreenElement === this.$refs.window) document.exitFullscreen().catch(() => {});
      }
    }
  },
  mounted() {
    this.mode = window.matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop";
    this.fullscreenSupported = Boolean(document.fullscreenEnabled && this.$refs.window.requestFullscreen);
    this.observer = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) { this.stageWidth = width; this.stageHeight = height; }
    });
    this.observer.observe(this.$refs.stage);
    document.addEventListener("fullscreenchange", this.onFullscreen);
    if (this.active) this.beginLoad();
  },
  beforeUnmount() {
    clearTimeout(this.loadTimer);
    this.availabilityController?.abort();
    this.observer?.disconnect();
    document.removeEventListener("fullscreenchange", this.onFullscreen);
  },
  methods: {
    beginLoad() {
      this.availabilityController?.abort();
      const controller = new AbortController();
      this.availabilityController = controller;
      this.reachable = false;
      this.status = "loading";
      this.loadTimer = setTimeout(this.failed, 25000);
      // Iframe load events also fire for browser network-error pages.
      fetch(this.project.url, { mode: "no-cors", credentials: "omit", signal: controller.signal })
        .then(() => {
          if (this.active && this.availabilityController === controller && !controller.signal.aborted) this.reachable = true;
        })
        .catch(error => {
          if (error.name !== "AbortError" && this.active && this.availabilityController === controller) this.failed();
        });
    },
    loaded() { if (this.status === "failed") return; clearTimeout(this.loadTimer); this.status = "ready"; },
    failed() { clearTimeout(this.loadTimer); this.availabilityController?.abort(); this.status = "failed"; },
    reload() { clearTimeout(this.loadTimer); this.beginLoad(); this.revision++; },
    onFullscreen() { this.expanded = document.fullscreenElement === this.$refs.window; },
    async toggleFullscreen() {
      try {
        if (this.expanded) await document.exitFullscreen();
        else await this.$refs.window.requestFullscreen();
      } catch { /* The external link remains available when full screen is denied. */ }
    }
  }
};
</script>

<style scoped>
.preview-window { min-width: 0; overflow: hidden; border: 1px solid #cbd9e5; border-radius: 8px; background: #eaf0f4; box-shadow: 0 9px 24px #243d5410; }
.preview-toolbar { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 9px 0 13px; border-bottom: 1px solid #d5e0e9; background: #f7fafb; }
.preview-address { display: flex; align-items: center; gap: 7px; flex: 1; min-width: 0; color: #617386; font-size: 10px; }
.preview-address > span:last-child { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.preview-dot { width: 6px; height: 6px; flex-shrink: 0; border-radius: 50%; background: #a4b2bd; }
.preview-dot.is-live { background: #258257; box-shadow: 0 0 0 3px #25825712; }
.preview-modes, .preview-tools { display: flex; gap: 2px; align-items: center; }
.preview-modes { padding-right: 7px; border-right: 1px solid #d6e0e8; }
.preview-toolbar button, .preview-toolbar a { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; flex-shrink: 0; padding: 0; border: 0; border-radius: 4px; background: transparent; color: #4a6379; text-decoration: none; cursor: pointer; }
.preview-toolbar button:hover, .preview-toolbar a:hover { background: #e4ecf2; color: #153f63; }
.preview-toolbar button:disabled { opacity: .35; cursor: default; }
.preview-modes button[aria-pressed="true"] { background: #dde8ee; color: #193f61; }
.preview-toolbar .preview-start { gap: 5px; width: auto; padding: 0 9px; background: #e3f1ea; color: #256448; font: inherit; font-size: 11px; font-weight: 700; white-space: nowrap; }
.preview-toolbar .preview-start:hover { background: #cfe7da; color: #174e34; }
.preview-stage { position: relative; width: 100%; aspect-ratio: 16/11; overflow: hidden; background: #edf2f5; }
.preview-frame-surface { position: relative; height: 100%; margin: 0 auto; overflow: hidden; background: #fff; }
iframe { position: absolute; left: 0; top: 0; border: 0; display: block; transform-origin: top left; background: #fff; }
.preview-image { position: absolute; inset: 0; display: block; width: 100%; height: 100%; padding: 0; border: 0; background: #edf2f5; cursor: zoom-in; }
.preview-image > img { display: block; width: 100%; height: 100%; object-fit: contain; }
.preview-neutral { display: flex; height: 100%; flex-direction: column; align-items: center; justify-content: center; gap: 15px; color: #4e6a80; }
.preview-image-icon { position: absolute; bottom: 10px; right: 10px; display: grid; place-items: center; width: 30px; height: 30px; border: 1px solid #d0dce5; border-radius: 4px; background: #ffffffed; color: #3a5d7b; }
.preview-archive { position: absolute; top: 10px; left: 10px; padding: 4px 7px; background: #fffffff0; color: #425971; font-size: 10px; border-radius: 4px; }
.preview-loading { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 9px; padding: 12px 16px; border: 1px solid #d4e0e9; border-radius: 6px; background: #fffffff2; font-size: 12px; color: #35556e; pointer-events: none; }
.preview-spinner { animation: preview-spin 1s linear infinite; }
.preview-failure { position: absolute; inset: auto 12px 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 12px; background: #fff; border: 1px solid #d6dfe7; border-radius: 6px; color: #53677a; font-size: 12px; }
.preview-failure a { display: inline-flex; align-items: center; gap: 6px; color: #205c90; }
.preview-window:fullscreen { display: flex; flex-direction: column; width: 100%; height: 100%; border: 0; border-radius: 0; background: #eaf0f4; }
.preview-window:fullscreen .preview-stage { flex: 1; min-height: 0; aspect-ratio: auto; }
.preview-window:fullscreen .preview-toolbar { flex-shrink: 0; }
button:focus-visible, a:focus-visible, iframe:focus-visible { outline: 3px solid #267dc5; outline-offset: -3px; }
@keyframes preview-spin { to { transform: rotate(360deg); } }
@media (max-width: 600px) {
  .preview-toolbar { gap: 4px; height: 42px; padding: 0 5px 0 8px; }
  .preview-address { font-size: 9px; gap: 5px; }
  .preview-modes { padding-right: 3px; }
  .preview-toolbar button, .preview-toolbar a { width: 26px; height: 30px; }
  .preview-toolbar .preview-start { padding: 0 7px; font-size: 10px; }
  .preview-live .preview-stage { aspect-ratio: 4/5; }
}
@media (prefers-reduced-motion: reduce) { .preview-spinner { animation: none; } }
</style>
