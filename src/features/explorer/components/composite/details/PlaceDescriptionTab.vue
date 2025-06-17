<script setup>
defineProps({
  place: {
    type: Object,
    required: true
  }
});
</script>

<template>
  <div class="space-y-6">
    <div class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
      <h2 class="text-2xl font-bold mb-4">Acerca de este lugar</h2>
      <p class="text-[#A8BBCF] leading-relaxed">{{ place.informacion_completa.descripcion_detallada }}</p>
    </div>

    <div class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
      <h3 class="text-xl font-semibold mb-4 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#F4B740]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
        </svg>
        Recomendaciones importantes
      </h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div v-for="(recomendacion, index) in place.informacion_completa.recomendaciones" :key="index"
             class="flex items-start gap-3 p-3 bg-[#0D1119] rounded-xl">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4] mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span class="text-sm text-[#A8BBCF]">{{ recomendacion }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>