<template>
  <div class="teaching-tab">
    <h2>{{ copy.title }}</h2>
    <nav class="teaching-switch" :aria-label="copy.title">
      <button type="button" :aria-pressed="view === 'courses'" aria-controls="teaching-courses" @click="view = 'courses'">{{ copy.coursesLabel }}</button>
      <button type="button" :aria-pressed="view === 'supervision'" aria-controls="teaching-supervision" @click="view = 'supervision'">{{ copy.supervisionLabel }}</button>
    </nav>
    <section v-if="view === 'courses'" id="teaching-courses" class="teaching-section">
      <header class="teaching-heading"><h3>{{ copy.overallTitle }}</h3><span>{{ copy.sinceLabel }}</span></header>
      <ul class="current-courses">
        <li v-for="subject in copy.courseOverview" :key="subject" class="activity-card course-card">
          <BookOpen :size="20" :stroke-width="1.7" aria-hidden="true" /><span>{{ subject }}</span>
        </li>
      </ul>
      <h3 class="teaching-section-title archive-heading">{{ copy.historyTitle }}</h3>
      <div class="accordion-list history-list">
          <details
            v-for="term in copy.history"
            :key="term.period"
            class="activity-card teaching-accordion"
          >
            <summary>
              <span>{{ term.period }}</span>
              <span class="count-badge">{{ term.subjects.length }} {{ copy.courseCountLabel }}</span>
            </summary>
            <div class="accordion-content">
              <ul class="subject-list">
                <li v-for="subject in term.subjects" :key="subject">
                  {{ subject }}
                </li>
              </ul>
            </div>
          </details>
        </div>
      </section>

      <section v-else id="teaching-supervision" class="teaching-section">
        <header class="teaching-heading"><h3>{{ copy.supervisionLabel }}</h3><span>{{ copy.byYear }}</span></header>
        <nav class="supervision-years" :aria-label="copy.byYear">
          <button
            v-for="year in copy.supervision"
            :key="year.year"
            type="button"
            :aria-pressed="selectedYear === year.year"
            aria-controls="supervision-topics"
            @click="selectedYear = year.year"
          >
            <strong>{{ year.year }}</strong>
            <span>{{ year.workCount || year.topics.length }} {{ copy.workCountLabel }}</span>
          </button>
        </nav>
        <div id="supervision-topics" class="supervision-topics">
          <header class="topics-heading">
            <h4>{{ copy.topicsLabel }} · {{ activeYear.year }}</h4>
            <span v-if="activeYear.workCount && activeYear.workCount !== activeYear.topics.length">{{ activeYear.topics.length }} {{ copy.topicCountLabel }} / {{ activeYear.workCount }} {{ copy.workCountLabel }}</span>
          </header>
          <ul class="topic-list">
            <li v-for="topic in activeYear.topics" :key="`${activeYear.year}-${topic}`">{{ topic }}</li>
          </ul>
        </div>
      </section>
  </div>
</template>

<script>
import { BookOpen } from "@lucide/vue";
import "../../styles/activityCards.css";

const teachingCopy = {
  en: {
    title: "Teaching",
    overallTitle: "Courses I've Taught",
    sinceLabel: "Since 2021 · SK & EN",
    topicsLabel: "Thesis Topics",
    courseOverview: ["Python Programming", "C Programming", "Fundamentals of Algorithms and Programming", "User Interfaces & User Experience", "Database Systems", "Requirements Engineering", "Advanced Software Engineering", "Information Systems Security", "Current Trends in Informatics 1", "Current Trends in Informatics 2"],
    coursesLabel: "Courses",
    supervisionLabel: "Thesis Supervision",
    currentTitle: "Current Semester",
    byYear: "By graduation year",
    historyTitle: "Teaching History",
    supervisionTitle: "Thesis Supervision (Topics)",
    courseCountLabel: "courses",
    workCountLabel: "works",
    topicCountLabel: "unique topics",
    history: [
      {
        period: "Fall 2026",
        current: true,
        subjects: [
          "Python Programming (lecture & lab)",
          "User Interfaces & User Experience (SK) (1 lab)",
          "Current Trends in Informatics (EN) (lecture)",
          "Fundamentals of Algorithms and Programming (EN) (lecture & lab)",
          "User Interfaces & User Experience (EN) (lecture & lab)"
        ]
      },
      {
        period: "Spring 2026",
        subjects: [
          "C Programming (EN) (lecture & lab)",
          "Database Systems (1 lab)"
        ]
      },
      {
        period: "Fall 2025",
        subjects: [
          "User Interfaces & User Experience (SK) (1 lab)",
          "User Interfaces & User Experience (EN) (lecture & lab)",
          "Fundamentals of Algorithms and Programming (EN) (lecture & lab)",
          "Advanced Software Engineering (2 labs)"
        ]
      },
      {
        period: "Spring 2025",
        subjects: [
          "Database Systems (2 labs)",
          "Current Trends in Informatics 2 (EN) (lecture & lab)",
          "C Programming (EN) (lecture & lab)"
        ]
      },
      {
        period: "Fall 2024",
        subjects: [
          "Requirements Engineering (2 labs)",
          "User Interfaces & User Experience (EN) (lecture & lab)",
          "Fundamentals of Algorithms and Programming (EN) (lecture & lab)",
          "Current Trends in Informatics 1 (EN) (lecture)"
        ]
      },
      {
        period: "Spring 2024",
        subjects: [
          "Current Trends in Informatics 1 (EN) (lecture)",
          "C Programming (EN) (lecture & lab)",
          "Information Systems Security (2 labs)"
        ]
      },
      {
        period: "Fall 2023",
        subjects: [
          "User Interfaces & User Experience (SK) (2 labs)",
          "User Interfaces & User Experience (EN) (lecture & lab)",
          "Fundamentals of Algorithms and Programming (EN) (lecture & lab)",
          "Current Trends in Informatics 1 (EN) (lecture)"
        ]
      },
      {
        period: "Spring 2023",
        subjects: ["C Programming (2 labs)"]
      },
      {
        period: "Fall 2022",
        subjects: [
          "User Interfaces & User Experience (SK) (1 lab)",
          "Fundamentals of Algorithms and Programming (1 lab)"
        ]
      },
      {
        period: "Spring 2022",
        subjects: ["C Programming (2 labs)"]
      },
      {
        period: "Fall 2021",
        subjects: ["Fundamentals of Algorithms and Programming (2 labs)"]
      }
    ],
    supervision: [
      {
        year: "2027",
        current: true,
        workCount: 33,
        topics: [
          "Design and evaluation of learning materials for Python programming",
          "Visualizing how small source-code changes affect program behavior",
          "Comparing RAG and fine-tuning for local language models",
          "Analysis and automation of network security tasks using Python",
          "Predicting corporate financial distress from accounting and macroeconomic data",
          "Predicting electricity consumption using weather data and machine-learning models",
          "Design and development of materials for a Python course",
          "Extending an automated programming-assignment assessment system",
          "Impact of architecture and state management on Flutter application maintainability",
          "Game scenario design and balancing game mechanics in Godot",
          "Identifying signs of Alzheimer's disease from acoustic speech features",
          "Extending Athena with analysis and visualization of programming-assignment results",
          "Designing a data lakehouse for real-estate listing analysis and price estimation",
          "Implementing and tuning game mechanics in Godot",
          "Scenario and game-mechanics design for a web game",
          "Impact of available tools and feedback on language-agent performance in game tasks",
          "Security constraints for file uploads in web applications",
          "Methods for verifying behavior preservation during legacy-code refactoring",
          "Impact of task wording and context on language-model solutions to programming problems",
          "Evaluating the relevance of financial news to ETF portfolio composition",
          "Comparing calendar-planning approaches with user constraints",
          "Statistical analysis of features for source-code authorship attribution",
          "Sequential models for source-code authorship attribution",
          "Source-code authorship attribution using static and behavioral features"
        ]
      },
      {
        year: "2026",
        topics: [
          "TUKE showcase",
          "Department dashboard",
          "Anonymized style profile generation from code structure",
          "Reverse identification experiment",
          "Impact of programming language on author identifiability",
          "Automated code-style categorization by typologies",
          "Integrity validation and style deviation detection",
          "Normalization strategies for source-code authorship attribution",
          "Sandboxed environment for behavioral biometrics collection",
          "CFG vs AST vs token embeddings comparison",
          "Synthetic code dataset generator for identification systems",
          "Vector representation of source code",
          "Traditional classifiers for programmer attribution",
          "Behavioral + static features for authorship attribution",
          "Clustering visualization of similar source code",
          "Personalized programming education from behavioral and static data",
          "AST stylometric feature extraction and mapping"
        ]
      },
      {
        year: "2025",
        topics: [
          "Comparison of PWA frameworks",
          "Keystroke dynamics tracking application",
          "Web platform for mental disorder diagnostics",
          "Web platform for employees",
          "Java API for OS and hardware information",
          "Steganography for integrity of student assignments",
          "Machine learning for programmer identification",
          "Energy consumption visualization per code component",
          "Mobile app for mental health support",
          "Digitization and automation in energy market management",
          "Automated program testing system",
          "Educational game for algorithmic fundamentals",
          "Source-code similarity via structural and stylistic features"
        ]
      },
      {
        year: "2024",
        topics: [
          "Optimizing security protocols through simulated cyberattacks",
          "Vulnerability scanning system for web applications",
          "Protection strategies against vulnerabilities in cloud systems",
          "Information system for sports clubs",
          "Tool for quantifying and analyzing technical debt in software",
          "Monolith vs microservices in a document-sharing app",
          "Application for dyslexia diagnosis and treatment support",
          "Web platform for code documentation generation",
          "3D web multiplayer game using WebSockets",
          "Monitoring and analytics tool for web site activity"
        ]
      }
    ]
  },
  sk: {
    title: "Výučba",
    overallTitle: "Predmety, ktoré som vyučoval",
    sinceLabel: "Od roku 2021 · SK a EN",
    topicsLabel: "Témy záverečných prác",
    courseOverview: ["Programovanie v Pythone", "Programovanie v jazyku C", "Základy algoritmizácie a programovania", "Používateľské rozhrania a používateľská skúsenosť", "Databázové systémy", "Inžinierstvo požiadaviek", "Pokročilé softvérové inžinierstvo", "Bezpečnosť informačných systémov", "Aktuálne trendy v informatike 1", "Aktuálne trendy v informatike 2"],
    coursesLabel: "Predmety",
    supervisionLabel: "Vedenie prác",
    currentTitle: "Aktuálny semester",
    byYear: "Podľa roka ukončenia",
    historyTitle: "História výučby",
    supervisionTitle: "Vedenie záverečných prác (témy)",
    courseCountLabel: "predmetov",
    workCountLabel: "prác",
    topicCountLabel: "jedinečných tém",
    history: [
      {
        period: "Jeseň 2026",
        current: true,
        subjects: [
          "Programovanie v Pythone (prednáška a cvičenie)",
          "Používateľské rozhrania a používateľská skúsenosť (SK) (1 cvičenie)",
          "Aktuálne trendy v informatike (EN) (prednáška)",
          "Základy algoritmizácie a programovania (EN) (prednáška a cvičenie)",
          "Používateľské rozhrania a používateľská skúsenosť (EN) (prednáška a cvičenie)"
        ]
      },
      {
        period: "Jar 2026",
        subjects: [
          "Programovanie v jazyku C (EN) (prednáška a cvičenie)",
          "Databázové systémy (1 cvičenie)"
        ]
      },
      {
        period: "Jeseň 2025",
        subjects: [
          "Používateľské rozhrania a používateľská skúsenosť (SK) (1 cvičenie)",
          "Používateľské rozhrania a používateľská skúsenosť (EN) (prednáška a cvičenie)",
          "Základy algoritmizácie a programovania (EN) (prednáška a cvičenie)",
          "Pokročilé softvérové inžinierstvo (2 cvičenia)"
        ]
      },
      {
        period: "Jar 2025",
        subjects: [
          "Databázové systémy (2 cvičenia)",
          "Aktuálne trendy v informatike 2 (EN) (prednáška a cvičenie)",
          "Programovanie v jazyku C (EN) (prednáška a cvičenie)"
        ]
      },
      {
        period: "Jeseň 2024",
        subjects: [
          "Inžinierstvo požiadaviek (2 cvičenia)",
          "Používateľské rozhrania a používateľská skúsenosť (EN) (prednáška a cvičenie)",
          "Základy algoritmizácie a programovania (EN) (prednáška a cvičenie)",
          "Aktuálne trendy v informatike 1 (EN) (prednáška)"
        ]
      },
      {
        period: "Jar 2024",
        subjects: [
          "Aktuálne trendy v informatike 1 (EN) (prednáška)",
          "Programovanie v jazyku C (EN) (prednáška a cvičenie)",
          "Bezpečnosť informačných systémov (2 cvičenia)"
        ]
      },
      {
        period: "Jeseň 2023",
        subjects: [
          "Používateľské rozhrania a používateľská skúsenosť (SK) (2 cvičenia)",
          "Používateľské rozhrania a používateľská skúsenosť (EN) (prednáška a cvičenie)",
          "Základy algoritmizácie a programovania (EN) (prednáška a cvičenie)",
          "Aktuálne trendy v informatike 1 (EN) (prednáška)"
        ]
      },
      {
        period: "Jar 2023",
        subjects: ["Programovanie v jazyku C (2 cvičenia)"]
      },
      {
        period: "Jeseň 2022",
        subjects: [
          "Používateľské rozhrania a používateľská skúsenosť (SK) (1 cvičenie)",
          "Základy algoritmizácie a programovania (1 cvičenie)"
        ]
      },
      {
        period: "Jar 2022",
        subjects: ["Programovanie v jazyku C (2 cvičenia)"]
      },
      {
        period: "Jeseň 2021",
        subjects: ["Základy algoritmizácie a programovania (2 cvičenia)"]
      }
    ],
    supervision: [
      {
        year: "2027",
        current: true,
        workCount: 33,
        topics: [
          "Návrh a vyhodnotenie učebných materiálov pre programovanie v Pythone",
          "Vizualizácia vplyvu malých zmien v zdrojovom kóde na správanie programu",
          "Porovnanie RAG a fine-tuningu lokálnych jazykových modelov",
          "Analýza a automatizácia úloh sieťovej bezpečnosti pomocou Pythonu",
          "Predikcia finančného distressu podnikov na základe účtovných a makroekonomických údajov",
          "Predikcia spotreby elektrickej energie s využitím meteorologických dát a modelov strojového učenia",
          "Návrh a tvorba materiálov pre kurz programovania v Pythone",
          "Rozšírenie systému na automatizované hodnotenie programátorských zadaní",
          "Vplyv architektúry a state managementu na udržateľnosť aplikácií vo Flutteri",
          "Návrh herného scenára a vyvažovanie herných mechaník v prostredí Godot",
          "Identifikácia príznakov Alzheimerovej choroby na základe akustických vlastností reči",
          "Rozšírenie systému Athena o analýzu a vizualizáciu výsledkov programátorských zadaní",
          "Návrh dátového lakehouse systému na analýzu realitných ponúk a odhad cien nehnuteľností",
          "Implementácia a ladenie herných mechaník v prostredí Godot",
          "Návrh scenára a herných mechaník webovej hry",
          "Vplyv dostupných nástrojov a spätnej väzby na výkon jazykových agentov v herných úlohách",
          "Analýza bezpečnostných obmedzení pri nahrávaní súborov do webových aplikácií",
          "Metódy overovania zachovania správania pri refaktoringu legacy kódu",
          "Vplyv formulácie zadania a poskytnutého kontextu na riešenie programátorských úloh jazykovými modelmi",
          "Hodnotenie relevantnosti finančných správ vzhľadom na zloženie portfólia ETF",
          "Porovnanie prístupov k plánovaniu kalendára pri zohľadnení používateľských obmedzení",
          "Štatistická analýza čŕt pri identifikácii autorstva zdrojového kódu",
          "Sekvenčné modely pre identifikáciu autorstva zdrojového kódu",
          "Atribúcia autorstva zdrojového kódu pomocou statických a behaviorálnych čŕt"
        ]
      },
      {
        year: "2026",
        topics: [
          "TUKE showcase",
          "Dashboard katedry",
          "Generovanie anonymizovaného štýlového profilu zo štruktúry kódu",
          "Experiment spätnej identifikácie",
          "Vplyv programovacieho jazyka na identifikovateľnosť autora",
          "Automatizovaná kategorizácia štýlu kódu podľa typológií",
          "Validácia integrity a detekcia odchýlok štýlu",
          "Normalizačné stratégie pri určovaní autorstva zdrojového kódu",
          "Sandboxované prostredie na zber behaviorálnych biometrík",
          "Porovnanie CFG, AST a tokenových embeddingov",
          "Generátor syntetického datasetu kódu pre identifikačné systémy",
          "Vektorová reprezentácia zdrojového kódu",
          "Tradičné klasifikátory na atribúciu programátora",
          "Behaviorálne a statické príznaky na určovanie autorstva",
          "Vizualizácia zhlukovania podobného zdrojového kódu",
          "Personalizované vzdelávanie v programovaní z behaviorálnych a statických dát",
          "Extrakcia a mapovanie stylometrických príznakov AST"
        ]
      },
      {
        year: "2025",
        topics: [
          "Porovnanie PWA frameworkov",
          "Aplikácia na sledovanie dynamiky stlačení klávesov",
          "Webová platforma na diagnostiku duševných porúch",
          "Webová platforma pre zamestnancov",
          "Java API pre informácie o OS a hardvéri",
          "Steganografia na zabezpečenie integrity študentských zadaní",
          "Strojové učenie na identifikáciu programátorov",
          "Vizualizácia spotreby energie podľa komponentov kódu",
          "Mobilná aplikácia na podporu duševného zdravia",
          "Digitalizácia a automatizácia v riadení energetického trhu",
          "Systém na automatizované testovanie programov",
          "Edukačná hra pre základy algoritmizácie",
          "Podobnosť zdrojového kódu cez štrukturálne a štylistické príznaky"
        ]
      },
      {
        year: "2024",
        topics: [
          "Optimalizácia bezpečnostných protokolov cez simulované kybernetické útoky",
          "Systém na skenovanie zraniteľností webových aplikácií",
          "Stratégie ochrany proti zraniteľnostiam v cloudových systémoch",
          "Informačný systém pre športové kluby",
          "Nástroj na kvantifikáciu a analýzu technického dlhu v softvéri",
          "Monolit vs. mikroslužby v aplikácii na zdieľanie dokumentov",
          "Aplikácia na diagnostiku dyslexie a podporu liečby",
          "Webová platforma na generovanie dokumentácie kódu",
          "3D webová multiplayer hra pomocou WebSockets",
          "Monitorovací a analytický nástroj aktivity webu"
        ]
      }
    ]
  }
};

export default {
  name: "TeachingTab",
  components: { BookOpen },
  data() { return { view: "courses", selectedYear: "2027" }; },
  props: {
    language: {
      type: String,
      default: "en"
    }
  },
  computed: {
    activeYear() { return this.copy.supervision.find(year => year.year === this.selectedYear) || this.copy.supervision[0]; },
    copy() {
      return teachingCopy[this.language] || teachingCopy.en;
    }
  }
};
</script>

<style scoped>
.teaching-switch { display: flex; width: fit-content; max-width: 100%; gap: 4px; padding: 5px; margin: 0 auto 28px; border: 1px solid #bdcede; border-radius: 999px; background: #e8f0f7; }
.teaching-switch button { min-height: 40px; padding: 8px 20px; border: 0; border-radius: 999px; background: transparent; color: #345675; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.teaching-switch button[aria-pressed="true"] { background: #163a66; color: #fff; box-shadow: 0 3px 8px #163a6629; }
.teaching-switch button:focus-visible { outline: 3px solid #267dc5; outline-offset: 3px; }
.teaching-heading { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; }
.teaching-heading h3 { margin: 0; color: #163a66; font-size: 16px; }
.teaching-heading > span { color: #3d5874; font-size: 14px; font-weight: 500; }
.current-courses { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 0; margin: 0; list-style: none; }
.course-card { display: flex; gap: 14px; align-items: flex-start; font-size: 15px; line-height: 1.65; color: #244966; font-weight: 600; }
.course-card > svg { flex-shrink: 0; color: #32678e; margin-top: 3px; }
.archive-heading { margin-top: 30px; text-align: left !important; }
.history-list { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }

.teaching-section-title {
  font-size: 16px;
  font-weight: 700;
  color: #163a66;
  margin-bottom: 10px;
  text-align: center;
}

.accordion-list {
  display: grid;
  gap: 12px;
}

.teaching-accordion {
  padding: 0;
}

.teaching-accordion summary {
  display: flex;
  min-height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 15px 16px;
  flex-wrap: wrap;
  color: #163a66;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  list-style: none;
}

.teaching-accordion summary::-webkit-details-marker {
  display: none;
}

.teaching-accordion summary::before {
  content: "+";
  width: 18px;
  flex: 0 0 18px;
  color: #56718d;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  text-align: center;
}

.teaching-accordion[open] summary::before {
  content: "−";
}

.teaching-accordion summary > span:first-child {
  margin-right: auto;
}

.count-badge {
  max-width: 100%;
  color: #345675;
  font-size: 14px;
  font-weight: 600;
}

.accordion-content {
  padding: 0 18px 16px 42px;
  font-size: 15px;
  line-height: 1.7;
}

@media (max-width: 700px) {
  .current-courses, .history-list { grid-template-columns: 1fr; }
  .teaching-switch button { padding: 8px 14px; font-size: 12px; }
}

.subject-list {
  list-style: disc;
  margin: 6px 0 0 18px;
  padding: 0;
  color: inherit;
}

.subject-list li {
  margin-bottom: 8px;
  overflow-wrap: anywhere;
}

.supervision-years { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 24px; }
.supervision-years button { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; padding: 17px 20px; border: 1px solid #bdcede; border-radius: 8px; background: #f7fbff; color: #345675; text-align: left; font: inherit; cursor: pointer; }
.supervision-years button strong { font-size: 22px; color: #163a66; }
.supervision-years button span { font-size: 14px; font-weight: 600; }
.supervision-years button:hover { border-color: #46789f; background: #eaf2f8; }
.supervision-years button[aria-pressed="true"] { background: #163a66; border-color: #163a66; color: #fff; }
.supervision-years button[aria-pressed="true"] strong { color: #fff; }
.supervision-years button:focus-visible { outline: 3px solid #267dc5; outline-offset: 3px; }
.topics-heading { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.topics-heading h4 { margin: 0; font-size: 17px; color: #163a66; }
.topics-heading > span { color: #345675; font-size: 14px; font-weight: 500; }
.topic-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 30px; padding: 0; margin: 0; list-style: none; }
.topic-list li { padding: 14px 0; border-top: 1px solid #cddce8; color: #294d6b; font-size: 15px; line-height: 1.65; overflow-wrap: anywhere; }
@media (max-width: 700px) { .supervision-years { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .topic-list { grid-template-columns: 1fr; } }
</style>
