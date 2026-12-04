<template>
  <div class="work-tab">
    <div class="scrollable-content">
      <div
        v-for="item in copy.items"
        :key="`${item.role}-${item.period}`"
        class="work-block"
      >
        <header class="work-header">
          <img class="organization-logo" :class="{ 'organization-logo-telekom': item.organizationId === 'telekom' }" :src="organizations[item.organizationId].logo" alt="" width="100" height="50" />
          <div class="work-heading">
            <a class="organization-name" :href="organizations[item.organizationId].url" target="_blank" rel="noopener noreferrer">{{ item.organization }}</a>
            <div class="work-role-line"><h3 class="work-role">{{ item.role }}</h3><span class="work-period">{{ item.period }}</span></div>
          </div>
        </header>
        <p>{{ item.description }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import tukeLogo from "../../assets/organizations/tuke.png";
import telekomLogo from "../../assets/organizations/telekom.png";

const organizations = {
  tuke: { logo: tukeLogo, url: "https://www.tuke.sk/" },
  telekom: { logo: telekomLogo, url: "https://www.deutschetelekomitsolutions.sk/" }
};

const workCopy = {
  en: {
    title: "Professional Experience",
    items: [
      {
        role: "Assistant Professor",
        period: "AUG 2026 - Present",
        organization: "Technical University of Košice",
        organizationId: "tuke",
        description: "Teaching and mentoring students while continuing research in source code analysis, programmer identification, code similarity, and software engineering education."
      },
      {
        role: "UX Designer",
        period: "OCT 2023 - SEP 2024",
        organization: "Technical University of Košice",
        organizationId: "tuke",
        description: "Created user-centered solutions for public administration software, focusing on accessibility and intuitive design to simplify complex workflows."
      },
      {
        role: "Frontend Developer",
        period: "SEP 2021 - NOV 2023",
        organization: "Deutsche Telekom IT Solutions",
        organizationId: "telekom",
        description: "Developed user interfaces in Vue3 and Angular, contributed to automated testing with Selenium, and participated in agile Scrum practices to ensure smooth delivery and continuous improvement."
      },
      {
        role: "Student Teaching Assistant",
        period: "SEP 2021 - JUN 2023",
        organization: "Technical University of Košice",
        organizationId: "tuke",
        description: "Guided students in Algorithm Basics, C Programming, and UI/UX Design. Developed course materials, provided constructive feedback, and introduced Arduino-based projects to demonstrate real-world engineering applications."
      }
    ]
  },
  sk: {
    title: "Profesionálne skúsenosti",
    items: [
      {
        role: "Odborný asistent",
        period: "AUG 2026 - súčasnosť",
        organization: "Technická univerzita v Košiciach",
        organizationId: "tuke",
        description: "Vediem výučbu a mentorujem študentov, popri tom pokračujem vo výskume analýzy zdrojového kódu, identifikácie programátorov, podobnosti kódu a softvérového vzdelávania."
      },
      {
        role: "UX dizajnér",
        period: "OKT 2023 - SEP 2024",
        organization: "Technická univerzita v Košiciach",
        organizationId: "tuke",
        description: "Tvoril používateľsky orientované riešenia pre softvér verejnej správy so zameraním na prístupnosť a intuitívny dizajn, ktorý zjednodušuje komplexné pracovné postupy."
      },
      {
        role: "Frontend vývojár",
        period: "SEP 2021 - NOV 2023",
        organization: "Deutsche Telekom IT Solutions",
        organizationId: "telekom",
        description: "Vyvíjal používateľské rozhrania vo Vue3 a Angulari, podieľal sa na automatizovanom testovaní pomocou Selenium a pracoval v agilnom Scrum tíme na plynulom doručovaní riešení."
      },
      {
        role: "Študentský asistent výučby",
        period: "SEP 2021 - JÚN 2023",
        organization: "Technická univerzita v Košiciach",
        organizationId: "tuke",
        description: "Viedol študentov v predmetoch Základy algoritmizácie, Programovanie v jazyku C a UI/UX dizajn. Pripravoval študijné materiály, poskytoval spätnú väzbu a zavádzal projekty s Arduinom na ukážku praktických inžinierskych aplikácií."
      }
    ]
  }
};

export default {
  name: "WorkTab",
  data() { return { organizations }; },
  props: {
    language: {
      type: String,
      default: "en"
    }
  },
  computed: {
    copy() {
      return workCopy[this.language] || workCopy.en;
    }
  }
};
</script>

<style scoped>
.work-header { display: flex; align-items: center; gap: 18px; margin-bottom: 16px; }
.organization-logo { display: block; flex-shrink: 0; width: 100px; height: 50px; object-fit: contain; }
.organization-logo-telekom { padding: 9px; box-sizing: border-box; background: #e20074; }
.work-heading { min-width: 0; }
.organization-name { color: #163a66; font-size: 17px; font-weight: 700; line-height: 1.5; text-decoration: none; overflow-wrap: anywhere; }
.organization-name:hover { text-decoration: underline; text-underline-offset: 3px; }
.organization-name:focus-visible { outline: 3px solid #267dc5; outline-offset: 4px; }
.work-role-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; margin-top: 6px; }
.work-tab .work-block .work-role { margin: 0; color: #345675; font-size: 15px; line-height: 1.6; font-weight: 600; }
.work-period { color: #345675; font-size: 14px; line-height: 1.6; }
@media (max-width: 600px) { .work-header { gap: 12px; align-items: flex-start; } .organization-logo { width: 72px; height: 42px; } .organization-name { font-size: 16px; } }
</style>
