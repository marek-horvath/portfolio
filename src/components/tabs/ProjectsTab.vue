<template>
  <div class="projects-tab">
    <h2>{{ copy.title }}</h2>
    <p class="projects-intro">{{ copy.intro }}</p>
    <nav class="project-filters" :aria-label="copy.filterLabel">
      <button v-for="filter in filters" :key="filter.id" type="button" :aria-pressed="selectedCategory === filter.id" @click="selectCategory(filter.id)">
        {{ filter.label }}
      </button>
    </nav>
    <p class="project-filter-status" role="status">{{ visibleCount }} {{ copy.count }}</p>
    <section v-for="group in visibleGroups" :key="group.id" class="project-group" :aria-label="selectedCategory === 'all' ? copy.all : undefined" :aria-labelledby="selectedCategory === 'all' ? undefined : `project-group-${group.id}`">
      <div v-if="selectedCategory !== 'all'" class="project-group-heading"><h3 :id="`project-group-${group.id}`">{{ group.label }}</h3><span>{{ group.projects.length }}</span></div>
      <div class="projects-grid">
        <article v-for="(project, index) in group.projects" :key="project.id" v-scroll-reveal class="project-card" :class="{ 'project-featured': project.featured, 'project-reversed': index % 2 === 1 }" :data-project="project.id">
          <div class="project-media">
            <ProjectLivePreview
              :project="project"
              :image="project.images.length ? imageUrl(project.images[0], true) : ''"
              :language="locale"
              :active="activeLiveProject === project.id"
              @activate="activatePreview(project)"
              @stop="activeLiveProject = ''"
              @photos="openProject(project, $event)"
              @external="trackProject(project)"
            />
          </div>
          <div class="project-card-content">
            <div class="project-card-top"><span>{{ detail(project).type }}</span><span v-if="project.featured" class="project-selected">{{ copy.selected }}</span></div>
            <h4><button type="button" @click="openProject(project, $event)">{{ name(project) }}</button></h4>
            <p>{{ project.description[locale] }}</p>
            <p v-if="detail(project).result" class="project-outcome">{{ detail(project).result }}</p>
            <ul class="project-tags" :aria-label="copy.technologies"><li v-for="technology in project.technologies" :key="technology">{{ technology }}</li></ul>
            <div class="project-actions">
              <button type="button" @click="openProject(project, $event)">{{ copy.detail }} <ArrowUpRight :size="15" aria-hidden="true" /></button>
              <a v-if="project.url" :href="project.url" target="_blank" rel="noopener noreferrer" @click="trackProject(project)">{{ project.access === 'protected' ? copy.website : copy.open }} <ExternalLink :size="14" aria-hidden="true" /></a>
              <a v-if="project.repository" :href="project.repository" target="_blank" rel="noopener noreferrer" :aria-label="`GitHub: ${name(project)}`" @click="trackProject(project, true)"><Github :size="16" aria-hidden="true" /><span>GitHub</span></a>
            </div>
          </div>
        </article>
      </div>
    </section>
    <section class="private-projects"><LockKeyhole :size="19" aria-hidden="true" /><div><h3>{{ copy.privateTitle }}</h3><p>{{ copy.privateText }}</p><ul><li v-for="item in copy.privateItems" :key="item.title"><strong>{{ item.title }}</strong><span>{{ item.description }}</span></li></ul></div></section>
    <Teleport to="body">
      <dialog ref="projectDialog" class="project-dialog" :class="{ 'project-dialog-zoom': zoomed }" aria-labelledby="project-dialog-title" @click="onBackdrop" @cancel.prevent="closeProject" @close="restoreFocus" @keydown="onDialogKeydown">
        <template v-if="activeProject">
          <header class="project-dialog-header"><div><span>{{ activeDetail.type }}</span><h2 id="project-dialog-title">{{ name(activeProject) }}</h2></div><button type="button" class="project-icon-button" :aria-label="copy.close" :title="copy.close" autofocus @click="closeProject"><X :size="22" aria-hidden="true" /></button></header>
          <div v-if="activeProject.images.length" class="project-gallery">
            <div class="project-gallery-stage" :class="{ 'project-gallery-portrait': isPortrait }">
              <img :src="imageUrl(activeProject.images[imageIndex])" :alt="`${name(activeProject)} — ${copy.preview} ${imageIndex + 1}`" />
              <button type="button" class="project-icon-button gallery-zoom" :aria-label="zoomed ? copy.reduce : copy.enlarge" :title="zoomed ? copy.reduce : copy.enlarge" @click="zoomed = !zoomed"><component :is="zoomed ? 'Minimize2' : 'Maximize2'" :size="19" aria-hidden="true" /></button>
            </div>
            <div v-if="activeProject.images.length > 1" class="project-gallery-controls">
              <button type="button" class="project-icon-button" :aria-label="copy.previous" :title="copy.previous" @click="changeImage(-1)"><ChevronLeft :size="20" aria-hidden="true" /></button>
              <button v-for="(file, index) in activeProject.images" :key="file" type="button" class="project-thumbnail" :aria-label="`${copy.photo} ${index + 1}`" :aria-pressed="imageIndex === index" @click="imageIndex = index"><img :src="imageUrl(file, true)" alt="" loading="lazy" /></button>
              <button type="button" class="project-icon-button" :aria-label="copy.next" :title="copy.next" @click="changeImage(1)"><ChevronRight :size="20" aria-hidden="true" /></button>
            </div>
            <p v-if="activeProject.archived" class="project-gallery-caption">{{ copy.archiveDetail }}</p>
          </div>
          <div class="project-dialog-body">
            <p class="project-dialog-intro">{{ activeProject.description[locale] }}</p>
            <div class="project-detail-sections"><section v-for="key in detailSections" :key="key"><h3>{{ copy[key] }}</h3><p>{{ activeDetail[key] }}</p></section></div>
            <p v-if="activeDetail.note" class="project-note">{{ activeDetail.note }}</p>
            <ul class="project-tags" :aria-label="copy.technologies"><li v-for="technology in activeProject.technologies" :key="technology">{{ technology }}</li></ul>
            <div class="project-actions">
              <a v-if="activeProject.url" :href="activeProject.url" target="_blank" rel="noopener noreferrer" @click="trackProject(activeProject)">{{ activeProject.access === 'protected' ? copy.website : copy.open }} <ExternalLink :size="16" aria-hidden="true" /></a>
              <a v-if="activeProject.repository" :href="activeProject.repository" target="_blank" rel="noopener noreferrer" @click="trackProject(activeProject, true)"><Github :size="16" aria-hidden="true" /> GitHub</a>
            </div>
          </div>
        </template>
      </dialog>
    </Teleport>
  </div>
</template>

<script>
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, GitFork as Github, LockKeyhole, Maximize2, Minimize2, X } from "@lucide/vue";
import ProjectLivePreview from "../ProjectLivePreview.vue";
import projects from "../../data/projects.json";
import { getProjectDetails } from "../../data/projectDetails";
import { trackClick } from "../../utils/analytics";
import scrollReveal from "../../utils/scrollReveal";

const images = require.context("../../assets/projects", false, /\.webp$/);
const copy = {
  en: {
    title: "Personal Projects", intro: "Applications, developer tools, games and websites — from university systems to personal experiments.",
    all: "All", filterLabel: "Project categories", categories: ["Tools & Infrastructure", "Systems & Applications", "Games & Interactive", "Websites & Presentation"],
    filterNames: ["Tools", "Systems", "Games", "Websites"],
    count: "projects", detail: "Details", selected: "Selected", preview: "application preview", archive: "Archive", archiveDetail: "Archival screenshot from the project; not a new test capture.",
    technologies: "Technologies", open: "Open project", website: "Website · sign-in", close: "Close project details", previous: "Previous image", next: "Next image", photo: "Image", enlarge: "Enlarge image", reduce: "Reduce image",
    problem: "The problem", solution: "The solution", result: "What it delivers", decisions: "Technical decisions",
    privateTitle: "Private projects", privateText: "A few other projects, described without client names or public links.",
    privateItems: [
      { title: "E-commerce storefront", description: "WordPress, WooCommerce, PHP and MariaDB; product personalization and order management." },
      { title: "Event website platform", description: "Next.js, React, TypeScript, Prisma and PostgreSQL; separate event websites, administration and guest responses." },
      { title: "Brand presentation website", description: "Next.js, TypeScript, Tailwind CSS and Framer Motion; a responsive site with animated content." },
      { title: "Social browser game", description: "Next.js, React and Tailwind CSS; rounds, custom challenges and score tracking." },
      { title: "Healthcare form UX prototype", description: "Expo, React Native Web and TypeScript; conditional inputs, validation and an illustrative report. A prototype without a backend or clinical validation." }
    ]
  },
  sk: {
    title: "Osobné projekty", intro: "Aplikácie, vývojárske nástroje, hry a weby — od univerzitných systémov po vlastné experimenty.",
    all: "Všetky", filterLabel: "Kategórie projektov", categories: ["Nástroje a infraštruktúra", "Komplexné systémy a aplikácie", "Hry a interaktívne projekty", "Prezentačné"],
    filterNames: ["Nástroje", "Aplikácie", "Hry", "Weby"],
    count: "projektov", detail: "Detail", selected: "Výber", preview: "náhľad aplikácie", archive: "Archív", archiveDetail: "Archívny záber z projektu; nejde o nový test aplikácie.",
    technologies: "Technológie", open: "Otvoriť projekt", website: "Web · prihlásenie", close: "Zavrieť detail projektu", previous: "Predchádzajúci obrázok", next: "Nasledujúci obrázok", photo: "Obrázok", enlarge: "Zväčšiť obrázok", reduce: "Zmenšiť obrázok",
    problem: "Problém", solution: "Riešenie", result: "Čo prináša", decisions: "Technické rozhodnutia",
    privateTitle: "Neverejné realizácie", privateText: "Ďalšie projekty stručne, bez názvov klientov a verejných odkazov.",
    privateItems: [
      { title: "E-shop", description: "WordPress, WooCommerce, PHP a MariaDB; personalizácia produktov a správa objednávok." },
      { title: "Platforma pre eventové weby", description: "Next.js, React, TypeScript, Prisma a PostgreSQL; samostatné weby podujatí, administrácia a odpovede hostí." },
      { title: "Prezentačný web značky", description: "Next.js, TypeScript, Tailwind CSS a Framer Motion; responzívny web s animovaným obsahom." },
      { title: "Spoločenská hra v prehliadači", description: "Next.js, React a Tailwind CSS; herné kolá, vlastné výzvy a priebežné skóre." },
      { title: "UX prototyp formulárov pre zdravotníctvo", description: "Expo, React Native Web a TypeScript; podmienené polia, validácia a ilustračná správa. Prototyp bez backendu a klinickej validácie." }
    ]
  }
};
const categoryIds = ["tools", "systems", "games", "websites"];
const projectOrder = ["athena", "python-course", "city-tycoon", "bandito-signal", "happy-aquarium", "programmers-day", "stillframe", "fei-rozvrh", "seug", "uni-crawl", "neurologia", "guess-who", "slovakdle", "football-predictions", "cnk", "krajcirstvo", "revik", "algoritmization", "monitoring", "workweek", "workspace-manager", "hraj-sk", "family-tree"];

export default {
  name: "ProjectsTab",
  directives: { scrollReveal },
  components: { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Github, LockKeyhole, Maximize2, Minimize2, ProjectLivePreview, X },
  props: { language: { type: String, default: "en" } },
  data() { return { projects, selectedCategory: "all", activeLiveProject: "", activeProject: null, imageIndex: 0, zoomed: false, returnFocus: null, previousOverflow: "" }; },
  computed: {
    locale() { return this.language === "sk" ? "sk" : "en"; },
    copy() { return copy[this.locale]; },
    rankedProjects() { return [...projects].sort((a, b) => projectOrder.indexOf(a.id) - projectOrder.indexOf(b.id)); },
    groups() { return categoryIds.map((id, i) => ({ id, label: this.copy.categories[i], projects: this.rankedProjects.filter(p => p.category === id) })); },
    filters() { return [{ id: "all", label: this.copy.all }, ...this.groups.map((g, index) => ({ id: g.id, label: this.copy.filterNames[index] }))]; },
    visibleGroups() { return this.selectedCategory === "all" ? [{ id: "all", label: this.copy.title, projects: this.rankedProjects }] : this.groups.filter(g => g.id === this.selectedCategory); },
    visibleCount() { return this.visibleGroups.reduce((sum, group) => sum + group.projects.length, 0); },
    activeDetail() { return this.activeProject ? this.detail(this.activeProject) : {}; },
    detailSections() { return ["problem", "solution", "result", "decisions"].filter(key => this.activeDetail[key]); },
    isPortrait() { return this.activeProject?.images[this.imageIndex]?.includes("mobile"); }
  },
  beforeUnmount() {
    if (this.$refs.projectDialog?.open) {
      this.$refs.projectDialog.close();
      document.body.style.overflow = this.previousOverflow;
    }
  },
  methods: {
    name(project) { return project.name[this.locale]; },
    detail(project) { return getProjectDetails(project.id, this.locale); },
    imageUrl(file, thumbnail = false) { return images(`./${thumbnail ? file.replace(".webp", "-thumb.webp") : file}`); },
    activatePreview(project) {
      if (project.access !== "public" || !project.url || new URL(project.url).protocol !== "https:") return;
      this.activeLiveProject = project.id;
      trackClick("project_preview_start", { label: project.name.en, targetUrl: project.url, language: this.locale });
    },
    selectCategory(id) { this.activeLiveProject = ""; this.selectedCategory = id; trackClick("project_filter", { label: id, language: this.locale }); },
    async openProject(project, event) {
      this.activeLiveProject = "";
      this.returnFocus = event.currentTarget;
      this.activeProject = project;
      this.imageIndex = 0;
      this.zoomed = false;
      this.previousOverflow = document.body.style.overflow;
      await this.$nextTick();
      this.$refs.projectDialog.showModal();
      document.body.style.overflow = "hidden";
      trackClick("project_detail", { label: project.name.en, language: this.locale });
    },
    closeProject() { this.$refs.projectDialog.close(); },
    restoreFocus() { document.body.style.overflow = this.previousOverflow; this.returnFocus?.focus({ preventScroll: true }); },
    onBackdrop(event) {
      if (event.target !== this.$refs.projectDialog) return;
      const rect = event.target.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) this.closeProject();
    },
    changeImage(delta) { this.imageIndex = (this.imageIndex + delta + this.activeProject.images.length) % this.activeProject.images.length; },
    onDialogKeydown(event) {
      if (event.key === "Tab") {
        const controls = [...this.$refs.projectDialog.querySelectorAll('button:not([disabled]), a[href]')].filter(el => el.getClientRects().length);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      if (!this.activeProject.images.length) return;
      if (event.key === "ArrowRight") { event.preventDefault(); this.changeImage(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); this.changeImage(-1); }
    },
    trackProject(project, repository = false) { trackClick(repository ? "project_github" : "project_open", { label: project.name.en, targetUrl: repository ? project.repository : project.url, language: this.locale, metadata: { type: project.category } }); }
  }
};
</script>

<style scoped>
.projects-intro { margin: 0 0 20px; color: #48627c; font-size: 14px; line-height: 1.6; text-align: center; }
.project-filters { display: flex; width: fit-content; max-width: 100%; flex-wrap: wrap; justify-content: center; gap: 4px; padding: 5px; margin: 0 auto 30px; border: 1px solid #bdcede; border-radius: 999px; background: #e8f0f7; box-shadow: inset 0 1px 2px #ffffffb3; }
.project-filters button { display: inline-flex; align-items: center; justify-content: center; min-height: 39px; padding: 8px 19px; border: 0; border-radius: 999px; background: transparent; color: #345675; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; text-align: center; transition: background .18s ease, color .18s ease, box-shadow .18s ease; }
.project-filters button:hover { background: #d7e5f1; color: #163a66; }
.project-filters button[aria-pressed="true"] { background: #163a66; color: #fff; box-shadow: 0 3px 8px #163a6629; }
.project-filter-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.project-group { margin-bottom: 32px; }
.project-group-heading { display: flex; justify-content: center; align-items: baseline; gap: 12px; margin: 0 0 14px; padding-bottom: 9px; border-bottom: 1px solid #d6e1ec; text-align: center; }
.project-group-heading h3 { margin: 0; color: #193f65; font-size: 17px; line-height: 1.4; }
.project-group-heading > span { color: #526a83; font-size: 12px; }
.projects-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
.project-card { min-width: 0; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: center; gap: 30px; padding: 38px 0; border-bottom: 2px solid #aebfd1; }
.project-card:first-child { padding-top: 6px; }
.project-card:last-child { border-bottom: 0; }
.project-media { min-width: 0; }
.project-reversed { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); }
.project-reversed .project-media { grid-column: 2; grid-row: 1; }
.project-reversed .project-card-content { grid-column: 1; grid-row: 1; }
.project-card-content { display: flex; flex-direction: column; gap: 15px; min-width: 0; padding: 14px 0; text-align: left; }
.project-card-top { display: flex; gap: 12px; align-items: center; color: #506981; font-size: 11px; flex-wrap: wrap; }
.project-selected { color: #2c638e; font-weight: 700; }
.project-card h4 { margin: 0; font-size: 23px; line-height: 1.35; overflow-wrap: anywhere; }
.project-card h4 button { padding: 0; border: 0; background: none; color: #163a66; font: inherit; font-weight: 700; text-align: left; cursor: pointer; }
.project-card-content > p { margin: 0; color: #405c76; font-size: 14px; line-height: 1.75; }
.project-card-content > .project-outcome { color: #647689; font-size: 12px; line-height: 1.7; }
.project-tags { display: flex; flex-wrap: wrap; gap: 6px; padding: 0; margin: auto 0 0; list-style: none; }
.project-tags li { max-width: 100%; padding: 4px 7px; border-radius: 4px; background: #eef3f8; color: #3d5c7a; font-size: 10px; line-height: 1.4; overflow-wrap: anywhere; }
.project-card .project-tags, .project-card .project-actions { justify-content: flex-start; }
.project-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 3px; }
.project-actions button, .project-actions a { display: inline-flex; gap: 5px; align-items: center; padding: 4px 0; border: 0; background: none; font: inherit; font-size: 12px; font-weight: 700; color: #205c90; text-decoration: none; cursor: pointer; }
.project-actions button:hover, .project-actions a:hover, .project-card h4 button:hover { color: #0b3458; text-decoration: underline; }
.private-projects { display: flex; gap: 13px; align-items: flex-start; padding: 22px 0 8px; border-top: 1px solid #d6e1ec; color: #5b6d80; }
.private-projects h3 { margin: 0 0 5px; font-size: 14px; color: #38536f; }
.private-projects p { margin: 0; font-size: 13px; line-height: 1.6; }
.private-projects > svg { flex-shrink: 0; }
.private-projects > div { min-width: 0; flex: 1; }
.private-projects ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 28px; list-style: none; padding: 0; margin: 22px 0 0; }
.private-projects li { display: flex; flex-direction: column; gap: 5px; font-size: 13px; line-height: 1.7; }
.private-projects li strong { color: #38536f; }
.project-dialog { box-sizing: border-box; width: min(880px, calc(100% - 40px)); max-height: calc(100dvh - 40px); padding: 0; border: 1px solid #bdcddd; border-radius: 8px; background: #fff; color: #294963; overflow: auto; overscroll-behavior: contain; box-shadow: 0 24px 90px #0c22354d; }
.project-dialog::backdrop { background: #122b43a8; backdrop-filter: blur(4px); }
.project-dialog-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 20px 24px; }
.project-dialog-header span { color: #567089; font-size: 12px; }
.project-dialog-header h2 { margin: 5px 0 0; color: #173f66; font-size: 23px; line-height: 1.3; overflow-wrap: anywhere; }
.project-icon-button { display: inline-grid; place-items: center; flex-shrink: 0; width: 38px; height: 38px; padding: 0; border: 1px solid #cbd7e3; background: #fff; border-radius: 6px; color: #254c71; cursor: pointer; }
.project-gallery { background: #edf1f5; padding: 12px; }
.project-gallery-stage { position: relative; display: grid; place-items: center; min-height: 180px; }
.project-gallery-stage > img { display: block; width: 100%; height: auto; max-height: 52dvh; object-fit: contain; }
.project-gallery-portrait > img { max-height: 65dvh; width: auto; max-width: 100%; }
.gallery-zoom { position: absolute; right: 6px; bottom: 6px; }
.project-gallery-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 12px; }
.project-thumbnail { display: block; width: 68px; height: 44px; padding: 2px; border: 2px solid transparent; border-radius: 4px; background: #fff; cursor: pointer; }
.project-thumbnail[aria-pressed="true"] { border-color: #28669d; }
.project-thumbnail img { display: block; width: 100%; height: 100%; object-fit: contain; }
.project-gallery-caption { margin: 9px 0 0; font-size: 11px; color: #526981; text-align: center; }
.project-dialog-body { padding: 24px; }
.project-dialog-intro { margin: 0 0 22px; font-size: 15px; line-height: 1.7; color: #2c4c69; }
.project-detail-sections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 26px; }
.project-detail-sections h3 { margin: 0 0 6px; font-size: 14px; color: #1c466d; }
.project-detail-sections p, .project-note { margin: 0; font-size: 13px; line-height: 1.7; }
.project-note { border-left: 3px solid #b8cfe3; padding: 8px 13px; margin: 22px 0; color: #506880; }
.project-dialog-body > .project-tags { margin-top: 22px; }
.project-dialog-body > .project-actions { margin-top: 18px; }
.project-dialog-zoom { width: min(1500px, calc(100% - 24px)); }
.project-dialog-zoom .project-gallery-stage > img { max-height: none; }
.projects-tab button:focus-visible, .projects-tab a:focus-visible, .project-dialog button:focus-visible, .project-dialog a:focus-visible { outline: 3px solid #267dc5; outline-offset: 3px; }
@media (max-width: 760px) {
  .project-card, .project-reversed { grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 30px 0; }
  .project-reversed .project-media, .project-reversed .project-card-content { grid-column: auto; grid-row: auto; }
  .project-card-content { padding: 0 2px 6px; gap: 12px; }
  .project-card h4 { font-size: 21px; }
}
@media (max-width: 600px) {
  .projects-intro { font-size: 13px; }
  .project-filters { gap: 3px; padding: 5px; border-radius: 24px; }
  .project-filters button { min-height: 38px; padding: 8px 13px; font-size: 12px; line-height: 1.5; }
  .project-group-heading h3 { font-size: 16px; }
  .project-card-content { padding: 0 2px 6px; }
  .project-card h4 { font-size: 20px; }
  .project-dialog { width: calc(100% - 16px); max-height: calc(100dvh - 16px); }
  .project-dialog-header { padding: 16px; }
  .project-dialog-header h2 { font-size: 19px; }
  .project-dialog-body { padding: 18px; }
  .project-detail-sections { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .project-dialog-intro { font-size: 14px; }
  .project-gallery { padding: 8px; }
  .project-gallery-stage { min-height: 100px; }
  .private-projects ul { grid-template-columns: minmax(0, 1fr); }
}
</style>
