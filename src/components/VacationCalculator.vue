<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { parseHHmmToMinutes } from "@/parsers/time";

// Monthly minutes -> weekly (/4.348) -> daily (/5) -> x20 vacation days per year -> per month (/12)
const VACATION_CONVERSION_FACTOR = 20 / (4.348 * 5 * 12);
const FACTOR_DISPLAY_DECIMALS = 4;

const { t } = useI18n();

const debitWorktime = ref("");

function parseDebitMinutes(value) {
  const minutes = parseHHmmToMinutes(value);
  return minutes !== null && minutes >= 0 ? minutes : null;
}

function minutesToHhmm(totalMinutes) {
  const rounded = Math.round(totalMinutes);
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

const rules = [
  (value) =>
    !value ||
    parseDebitMinutes(value) !== null ||
    t("vacationCalculator.invalidFormat")
];

const debitMinutes = computed(() => parseDebitMinutes(debitWorktime.value));

const vacationTime = computed(() => {
  if (debitMinutes.value === null) return "";
  return minutesToHhmm(debitMinutes.value * VACATION_CONVERSION_FACTOR);
});
</script>

<template>
  <v-expansion-panels style="max-width: 900px; margin: auto">
    <v-expansion-panel>
      <v-expansion-panel-title>{{
        t("vacationCalculator.title")
      }}</v-expansion-panel-title>
      <v-expansion-panel-text>
        <p class="mb-4">{{ t("vacationCalculator.explanation") }}</p>
        <v-row align="center" justify="center" no-gutters>
          <v-col cols="auto">
            <v-text-field
              v-model="debitWorktime"
              :label="t('vacationCalculator.debitWorktimeLabel')"
              placeholder="HH:MM"
              persistent-placeholder
              :rules="rules"
              validate-on="blur"
              variant="outlined"
              density="compact"
              style="width: 13rem"
            ></v-text-field>
          </v-col>
          <v-col cols="auto" class="px-3 pb-5 text-h6">&rarr;</v-col>
          <v-col cols="auto">
            <v-text-field
              :model-value="debitMinutes ?? ''"
              :label="t('vacationCalculator.minutesLabel')"
              class="display-field"
              variant="plain"
              tabindex="-1"
              density="compact"
              style="width: 9rem"
              persistent-placeholder
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="auto" class="px-3 pb-5 text-h6">&times;</v-col>
          <v-col cols="auto">
            <v-text-field
              :model-value="
                VACATION_CONVERSION_FACTOR.toFixed(FACTOR_DISPLAY_DECIMALS)
              "
              :label="t('vacationCalculator.factorLabel')"
              class="display-field"
              variant="plain"
              tabindex="-1"
              density="compact"
              style="width: 9rem"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="auto" class="px-3 pb-5 text-h6">=</v-col>
          <v-col cols="auto">
            <v-text-field
              :model-value="vacationTime"
              :label="t('vacationCalculator.resultLabel')"
              placeholder="HH:MM"
              persistent-placeholder
              variant="outlined"
              density="compact"
              style="width: 12rem"
              readonly
            ></v-text-field>
          </v-col>
        </v-row>
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
</template>

<style scoped>
.display-field {
  pointer-events: none;
}

.display-field :deep(input) {
  text-align: center;
}
</style>
