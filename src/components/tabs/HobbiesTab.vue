<template>
  <div class="hobbies-tab">
    <h2>{{ copy.title }}</h2>
    <p class="hobbies-intro">{{ copy.intro }}</p>
    <div class="hobbies-grid">
      <article v-for="achievement in copy.achievements" :key="achievement.event" class="activity-card achievement-card">
        <Trophy :size="21" :stroke-width="1.6" aria-hidden="true" />
        <div><h3>{{ achievement.event }}</h3><p>{{ achievement.result }}</p></div>
      </article>
    </div>
    <div class="hobbies-more">
      <article class="activity-card">
        <h3>{{ copy.eventsTitle }}</h3>
        <p>
        {{ copy.moreEvents }}
        <a
          href="https://devpost.com/marek79horvath?ref_content=user-portfolio&ref_feature=portfolio&ref_medium=global-nav"
          target="_blank"
          rel="noopener noreferrer"
        >
          DevPost
        </a>.
        </p>
      </article>
      <article class="activity-card">
        <h3>{{ copy.activeTitle }}</h3>
        <p>{{ copy.activeLife }}</p>
      </article>
    </div>
  </div>
</template>

<script>
import { Trophy } from "@lucide/vue";
import "../../styles/activityCards.css";

const hobbiesCopy = {
  en: {
    title: "Hobbies & Interests",
    eventsTitle: "More Hackathons",
    activeTitle: "Sport & Running",
    intro: "I often participate in hackathons to explore new ideas and collaborate with fellow developers. Below are some of my achievements from Hack Kosice:",
    achievements: [
      {
        event: "Hack Kosice 2024",
        result: "Winner [MLH] Best Domain Name from GoDaddy Registry"
      },
      {
        event: "Hack Kosice 2023",
        result: "Winner [MLH] Most Creative Use of GitHub"
      },
      {
        event: "Hack Kosice 2022",
        result: "Winner Visma Timeline Challenge"
      }
    ],
    moreEvents: "I've also participated in hackathons organized by Telekom, Erste Digital, Kosice Act in Space, and CITYTHON 2022. My project portfolio from these events is available on",
    activeLife: "Beyond programming, I enjoy staying active with football, squash, and regular workouts. I also take part in running events and have successfully completed the 100th Košice Peace Half Marathon."
  },
  sk: {
    title: "Záujmy",
    eventsTitle: "Ďalšie hackathony",
    activeTitle: "Šport a beh",
    intro: "Často sa zapájam do hackathonov, kde skúšam nové nápady a spolupracujem s ďalšími vývojármi. Niekoľko výsledkov z Hack Kosice:",
    achievements: [
      {
        event: "Hack Kosice 2024",
        result: "víťaz [MLH] Best Domain Name from GoDaddy Registry"
      },
      {
        event: "Hack Kosice 2023",
        result: "víťaz [MLH] Most Creative Use of GitHub"
      },
      {
        event: "Hack Kosice 2022",
        result: "víťaz Visma Timeline Challenge"
      }
    ],
    moreEvents: "Zúčastnil som sa aj hackathonov organizovaných spoločnosťami Telekom, Erste Digital, Kosice Act in Space a CITYTHON 2022. Projekty z týchto podujatí sú dostupné na",
    activeLife: "Mimo programovania rád zostávam aktívny cez futbal, squash a pravidelné tréningy. Zúčastňujem sa aj bežeckých podujatí a úspešne som absolvoval 100. Košický polmaratón mieru."
  }
};

export default {
  name: "HobbiesTab",
  components: { Trophy },
  props: {
    language: {
      type: String,
      default: "en"
    }
  },
  computed: {
    copy() {
      return hobbiesCopy[this.language] || hobbiesCopy.en;
    }
  }
};
</script>

<style scoped>
.hobbies-intro { margin: 0 0 20px; font-size: 14px; line-height: 1.7; color: #48627c; }
.hobbies-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.achievement-card { display: flex; align-items: flex-start; gap: 12px; }
.achievement-card > svg { flex-shrink: 0; color: #3d7099; margin-top: 2px; }
.hobbies-more { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
@media (max-width: 900px) { .hobbies-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .hobbies-more { grid-template-columns: 1fr; } }
</style>
