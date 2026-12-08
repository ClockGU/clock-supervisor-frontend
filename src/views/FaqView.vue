<script setup>
import { computed, onMounted, ref } from "vue";
import { useStore } from "vuex";
import { useI18n } from "vue-i18n";
import { mdiArrowLeft } from "@mdi/js";
import DOMPurify from "dompurify";
import { marked } from "marked";
import FaqService from "@/services/faq";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const store = useStore();
const { t } = useI18n();

const faqs = ref([]);
const loading = ref(false);
const error = ref(false);
const selectedFaq = ref(null);

const locale = computed(() => store.getters.locale);
const backTarget = computed(() => (store.getters.isLoggedIn ? "/main" : "/"));

// Group FAQs by heading: FAQs without heading come first, then the
// headed groups ordered by prio_level. Each group is sorted by prioritization.
const faqGroups = computed(() => {
  const groups = new Map();
  for (const faq of faqs.value) {
    const key = faq.faq_heading ? faq.faq_heading.prio_level : 0;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(faq);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, group]) => ({
      heading: group[0].faq_heading,
      faqs: [...group].sort((a, b) => a.prioritization - b.prioritization)
    }));
});

function localized(obj, field) {
  if (!obj) return "";
  return obj[`${locale.value}_${field}`] || obj[`de_${field}`] || "";
}

function parsedText(text) {
  return DOMPurify.sanitize(marked(text || ""));
}

onMounted(async () => {
  loading.value = true;
  try {
    faqs.value = await FaqService.list();
  } catch (e) {
    error.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <v-sheet style="width: 100%; min-height: 100vh">
    <v-toolbar>
      <v-btn :icon="mdiArrowLeft" :to="backTarget" :aria-label="t('faq.back')" />
      <v-toolbar-title>{{ t("faq.title") }}</v-toolbar-title>
      <v-spacer />
      <LanguageSwitcher />
    </v-toolbar>
    <v-container style="max-width: 1400px">
      <v-row v-if="loading" justify="center" class="my-10">
        <v-progress-circular
          :size="70"
          :width="7"
          color="primary"
          indeterminate
        />
      </v-row>
      <v-alert v-else-if="error" type="error" variant="tonal" class="my-4">
        {{ t("faq.loadError") }}
      </v-alert>
      <template v-else>
        <v-row
          v-for="group in faqGroups"
          :key="group.heading ? group.heading.prio_level : 0"
          class="mt-4 mx-2"
        >
          <h2 v-if="group.heading" class="my-6">
            {{ localized(group.heading, "heading") }}
          </h2>
          <v-expansion-panels v-model="selectedFaq" variant="accordion">
            <v-expansion-panel
              v-for="faq in group.faqs"
              :key="faq.id"
              :value="faq.id"
            >
              <v-expansion-panel-title
                class="text-body-1"
                :class="
                  selectedFaq === faq.id
                    ? 'font-weight-bold'
                    : 'font-weight-normal'
                "
              >
                {{ localized(faq, "question") }}
              </v-expansion-panel-title>
              <v-expansion-panel-text class="text-body-1 my-2">
                <span v-html="parsedText(localized(faq, 'answer'))"></span>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-row>
      </template>
      <p class="mt-10 mx-2">
        <i18n-t keypath="faq.text" scope="global">
          <template #link>
            <a class="text-no-wrap" :href="t('faq.url')" target="_blank" rel="noopener noreferrer">
              {{ t("faq.linktext") }}
            </a>
          </template>
        </i18n-t>
      </p>
    </v-container>
  </v-sheet>
</template>
