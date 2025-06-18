<script setup>
import { watch } from 'vue';
import { useTravelStyle } from '@/features/explorer/hooks/use-travel-style';
import TravelStyleCard from '@/features/explorer/components/ui/TravelStyleCard.vue';

const {
  showModal,
  styleTitle,
  styleDescription,
  styleIcon,
  styleColor,
  hasPreferences,
  openModal,
  save
} = useTravelStyle();

watch(showModal, (show) => {
  document.body.style.overflow = show ? 'hidden' : '';
});
</script>

<template>
  <section class="lg:hidden px-4 pt-4 space-y-4">
    <div class="space-y-2">
      <h2 class="font-medium text-[#C7B8E0]">Elige tu estilo de recorrido</h2>
      <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>

      <TravelStyleCard
          :title="styleTitle"
          :description="styleDescription"
          :has-preferences="hasPreferences"
          @click="openModal"
      />
    </div>

    <TravelStyleCard
        :title="styleTitle"
        :description="styleDescription"
        :has-preferences="hasPreferences"
        :icon="styleIcon"
        :color="styleColor"
        @click="openModal"
    />

  </section>
</template>

<style scoped>
</style>