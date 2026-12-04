<template>
  <div class="other-activities-tab">
    <div class="scrollable-content">
      <div
        v-for="section in orderedSections"
        :key="section.title"
        class="work-block"
      >
        <h3><a v-if="section.titleLink" :href="section.titleLink" target="_blank" rel="noopener noreferrer" class="activity-title-link">{{ section.title }} <ArrowUpRight :size="16" aria-hidden="true" /></a><template v-else>{{ section.title }}</template></h3>

        <ul v-if="section.reviewers" class="reviewer-list">
          <li v-for="venue in reviewerVenues" :key="venue.name">
            <a :href="venue.url" target="_blank" rel="noopener noreferrer" class="reviewer-link">{{ venue.name }} <ArrowUpRight :size="16" aria-hidden="true" /></a>
            <div class="reviewer-details">
              <span>{{ venue[language === 'sk' ? 'sk' : 'en'] }}</span>
              <a v-if="venue.rankingUrl" :href="venue.rankingUrl" target="_blank" rel="noopener noreferrer" class="reviewer-ranking">Q2 · SJR 2025</a>
            </div>
          </li>
        </ul>

        <ul v-else-if="section.projects" class="research-projects">
          <li v-for="item in section.projects" :key="item.label">
            <h4><a :href="item.link" target="_blank" rel="noopener noreferrer" class="activity-title-link">{{ item.label }} <ArrowUpRight :size="16" aria-hidden="true" /></a></h4>
            <p>{{ item.text }}</p>
          </li>
        </ul>

        <ul v-else-if="section.items" class="hack-list">
          <li v-for="item in section.items" :key="item.text">
            {{ item.text }}
            <a
              v-if="item.link"
              :href="item.link"
              target="_blank"
              rel="noopener"
            >
              {{ item.linkLabel }}
            </a>
          </li>
        </ul>

        <p v-else>
          {{ section.text }}
          <a
            v-if="section.link"
            :href="section.link"
            target="_blank"
            rel="noopener"
          >
            {{ section.linkLabel }}
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { ArrowUpRight } from "@lucide/vue";

const reviewerVenues = [
  { name: "Acta Polytechnica Hungarica", url: "https://acta.uni-obuda.hu/", en: "Journal · Engineering and applied sciences", sk: "Časopis · Inžinierstvo a aplikované vedy", rankingUrl: "https://www.scimagojr.com/journalsearch.php?q=19700173166&tip=sid" },
  { name: "PeerJ Computer Science", url: "https://peerj.com/computer-science/", en: "Journal · Computer science", sk: "Časopis · Informatika", rankingUrl: "https://www.scimagojr.com/journalsearch.php?q=21100830173&tip=sid" },
  { name: "SAMI 2026", url: "https://conf.uni-obuda.hu/sami2026/", en: "IEEE conference · Applied machine intelligence and informatics · Scopus", sk: "IEEE konferencia · Aplikovaná strojová inteligencia a informatika · Scopus" },
  { name: "Proceedings EEI", url: "https://eei.fei.tuke.sk/", en: "Peer-reviewed proceedings · Electrical engineering and informatics · FEI TUKE", sk: "Recenzovaný zborník · Elektrotechnika a informatika · FEI TUKE" },
  { name: "INES 2026", url: "https://amk.uni-obuda.hu/en/ines-2026-international-conference/", en: "IEEE conference · Intelligent engineering systems · Scopus", sk: "IEEE konferencia · Inteligentné inžinierske systémy · Scopus" },
  { name: "Ulysseus Young Explorers in Science (UYES)", url: "https://ojs.website.tuke.sk/TUKE", en: "Journal · Ulysseus university alliance", sk: "Časopis · Univerzitná aliancia Ulysseus" }
];

const otherActivitiesCopy = {
  en: {
    title: "Other Activities",
    sections: [
      {
        title: "Reviewer",
        id: "reviewer",
        reviewers: true
      },
      {
        title: "Summer School of Statistics | AUG 2025",
        id: "summer-school",
        text: "Participated in the Summer School of Statistics in Brno, focused on statistical methods and practical data analysis. ",
        link: "https://www.sciserv.cz/letni-skola-statistiky/",
        linkLabel: "sciserv.cz/letni-skola-statistiky"
      },
      {
        title: "Zenodo Research Artifacts",
        id: "artifacts",
        items: [
          {
            text: "Google Code Jam and Kick Start solutions dataset for source code authorship analysis (2008-2023): ",
            link: "https://zenodo.org/records/18901762",
            linkLabel: "Zenodo record 18901762"
          },
          {
            text: "Synthetic dataset of C source code mutations for source code similarity and robustness experiments: ",
            link: "https://zenodo.org/records/20312253",
            linkLabel: "Zenodo record 20312253"
          },
          {
            text: "Literature extraction script and curated bibliographic dataset for programmer attribution research: ",
            link: "https://zenodo.org/records/18641274",
            linkLabel: "Zenodo record 18641274"
          }
        ]
      },
      {
        title: "CURATE - Ulysseus Project",
        id: "curate",
        titleLink: "https://ulysseus.eu/news/final-curate-bootcamp-held-in-munster-highlights-european-co-creation-in-action/",
        text: "International collaboration and a semester-long project for GymBeam. Served as Product Owner and Scrum Master, led communication with the partner company, coordinated tasks, and delivered the final presentation at the University of Münster, Germany."
      },
      {
        title: "SCYR - Organizing Committee",
        id: "scyr",
        titleLink: "https://scyr.fei.tuke.sk/",
        text: "Member of the organizing committee for the SCYR doctoral conference. Helped process submissions, communicate with authors, and verify revisions after peer review."
      },
      {
        title: "Buddy Program",
        id: "buddy",
        titleLink: "https://tuke.sk/en/support-centre-for-tuke-students",
        text: "Volunteer mentoring at the Technical University of Košice, helping junior students adapt to university life and navigate academic processes."
      },
      {
        title: "Research Project Team Member",
        id: "projects",
        projects: [
          { label: "Ulysseus Seed Funding · Call 26/2", link: "https://ulysseus.eu/calls/ulysseus-seed-funding-programme-for-joint-research-and-innovation-groups-call-2/", text: "Human Vulnerability and Trust in the Age of Generative AI. As one of the group's main organizers, I brought in university partners and handle partner communication and coordination across the team." },
          { label: "VEGA 1/0630/22", link: "https://fei.tuke.sk/sk/projekty-na-fei#:~:text=1%2F0630%2F22", text: "Lowering Programmers' Cognitive Load Using Context-Dependent Dialogs." },
          { label: "KEGA 061TUKE-4/2025", link: "https://fei.tuke.sk/sk/projekty-na-fei", text: "Building Bridges between University and High School ICT Education." },
          { label: "APVV SK-HU-24-0037 / TéT 2024-1.2.5-TÉT-2024-00072", link: "https://www.apvv.sk/buxus/docs/vyzvy/bilateralne/sk-hu-2024/vysledky/SK-HU-2024_rozhodnutia.pdf#page=5", text: "Realistic Project Simulation and Intelligent Product Owner Assistant for Improving Software Engineering Education. A joint Slovak-Hungarian research project." }
        ]
      }
    ]
  },
  sk: {
    title: "Ďalšie aktivity",
    sections: [
      {
        title: "Recenzent",
        id: "reviewer",
        reviewers: true
      },
      {
        title: "Letná škola štatistiky | AUG 2025",
        id: "summer-school",
        text: "Zúčastnil som sa Letnej školy štatistiky v Brne so zameraním na štatistické metódy a praktickú analýzu dát. ",
        link: "https://www.sciserv.cz/letni-skola-statistiky/",
        linkLabel: "sciserv.cz/letni-skola-statistiky"
      },
      {
        title: "Výskumné artefakty na Zenodo",
        id: "artifacts",
        items: [
          {
            text: "Dataset riešení Google Code Jam a Kick Start na analýzu autorstva zdrojového kódu (2008-2023): ",
            link: "https://zenodo.org/records/18901762",
            linkLabel: "Zenodo record 18901762"
          },
          {
            text: "Syntetický dataset mutácií zdrojového kódu v jazyku C pre experimenty s podobnosťou a robustnosťou kódu: ",
            link: "https://zenodo.org/records/20312253",
            linkLabel: "Zenodo record 20312253"
          },
          {
            text: "Skript na extrakciu literatúry a kurátorovaný bibliografický dataset pre výskum atribúcie programátorov: ",
            link: "https://zenodo.org/records/18641274",
            linkLabel: "Zenodo record 18641274"
          }
        ]
      },
      {
        title: "CURATE - projekt Ulysseus",
        id: "curate",
        titleLink: "https://ulysseus.eu/news/final-curate-bootcamp-held-in-munster-highlights-european-co-creation-in-action/",
        text: "Medzinárodná spolupráca a semestrálny projekt pre GymBeam. Pôsobil som ako Product Owner a Scrum Master, viedol komunikáciu s partnerskou firmou, koordinoval úlohy a prezentoval finálne výsledky na University of Münster v Nemecku."
      },
      {
        title: "SCYR - organizačný výbor",
        id: "scyr",
        titleLink: "https://scyr.fei.tuke.sk/",
        text: "Člen organizačného výboru doktorandskej konferencie SCYR. Pomáhal som so spracovaním príspevkov, komunikáciou s autormi a kontrolou úprav po recenznom konaní."
      },
      {
        title: "Buddy program",
        id: "buddy",
        titleLink: "https://tuke.sk/en/support-centre-for-tuke-students",
        text: "Dobrovoľnícke mentorovanie na Technickej univerzite v Košiciach, pomoc mladším študentom pri adaptácii na univerzitný život a orientácii v akademických procesoch."
      },
      {
        title: "Riešiteľ výskumných projektov",
        id: "projects",
        projects: [
          { label: "Ulysseus Seed Funding · Výzva 26/2", link: "https://ulysseus.eu/calls/ulysseus-seed-funding-programme-for-joint-research-and-innovation-groups-call-2/", text: "Human Vulnerability and Trust in the Age of Generative AI. Som jedným z hlavných organizátorov tejto spoločnej výskumnej a inovačnej skupiny. Získal som univerzitných partnerov, zabezpečujem komunikáciu s nimi a koordinujem spoluprácu v tíme." },
          { label: "VEGA 1/0630/22", link: "https://fei.tuke.sk/sk/projekty-na-fei#:~:text=1%2F0630%2F22", text: "Znižovanie kognitívneho zaťaženia programátorov pomocou kontextovo závislých dialógov." },
          { label: "KEGA 061TUKE-4/2025", link: "https://fei.tuke.sk/sk/projekty-na-fei", text: "Budovanie mostov medzi univerzitným a stredoškolským vzdelávaním v oblasti IKT." },
          { label: "APVV SK-HU-24-0037 / TéT 2024-1.2.5-TÉT-2024-00072", link: "https://www.apvv.sk/buxus/docs/vyzvy/bilateralne/sk-hu-2024/vysledky/SK-HU-2024_rozhodnutia.pdf#page=5", text: "Realistická simulácia projektu a inteligentný asistent produktového vlastníka na zlepšenie vzdelávania v softvérovom inžinierstve. Spoločný slovensko-maďarský výskumný projekt." }
        ]
      }
    ]
  }
};

export default {
  name: "OtherActivitiesTab",
  components: { ArrowUpRight },
  data() { return { reviewerVenues }; },
  props: {
    language: {
      type: String,
      default: "en"
    }
  },
  computed: {
    orderedSections() {
      const order = ["reviewer", "projects", "scyr", "curate", "artifacts", "summer-school", "buddy"];
      return [...this.copy.sections].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    },
    copy() {
      return otherActivitiesCopy[this.language] || otherActivitiesCopy.en;
    }
  }
};
</script>

<style scoped>
.activity-title-link { color: #163a66; text-decoration: none; overflow-wrap: anywhere; }
.activity-title-link svg { display: inline-block; vertical-align: middle; margin-left: 3px; }
.activity-title-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.activity-title-link:focus-visible { outline: 3px solid #267dc5; outline-offset: 4px; border-radius: 3px; }
.research-projects { padding: 0; margin: 0; list-style: none; }
.research-projects li { padding: 18px 0; border-top: 1px solid #cddce8; }
.research-projects li:last-child { padding-bottom: 0; }
.research-projects h4 { margin: 0 0 7px; color: #163a66; font-size: 15px; line-height: 1.65; font-weight: 700; }
.research-projects p { margin: 0; color: #345675; font-size: 14px; line-height: 1.75; }
.reviewer-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; padding: 0; margin: 0; list-style: none; }
.reviewer-list li { min-width: 0; padding: 17px 0; border-top: 1px solid #cddce8; }
.reviewer-link { display: inline-flex; align-items: baseline; gap: 6px; color: #163a66; font-size: 15px; font-weight: 600; line-height: 1.65; text-decoration: none; overflow-wrap: anywhere; }
.reviewer-link svg { flex-shrink: 0; align-self: center; }
.reviewer-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.reviewer-details { display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px 12px; margin-top: 5px; font-size: 14px; line-height: 1.65; color: #345675; }
.reviewer-ranking { color: #245c82; font-weight: 600; text-underline-offset: 3px; }
.reviewer-list a:focus-visible { outline: 3px solid #267dc5; outline-offset: 4px; border-radius: 3px; }
@media (max-width: 700px) { .reviewer-list { grid-template-columns: 1fr; } }
</style>
