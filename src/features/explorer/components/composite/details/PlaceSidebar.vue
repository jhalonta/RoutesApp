<script setup>
defineProps({
  place: {
    type: Object,
    required: true
  }
});
</script>

<template>
  <div class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
    <h3 class="text-lg font-semibold mb-4">Información rápida</h3>

    <div class="space-y-4">
      <div class="pb-4 border-b border-[#3A3E4D]/20">
        <div class="flex items-center gap-2 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h4 class="font-medium">Horarios</h4>
        </div>
        <div class="space-y-1 text-sm text-[#A8BBCF]">
          <p>{{ place.informacion_completa.horarios_lugar.dias }}</p>
          <p>{{ place.informacion_completa.horarios_lugar.horario_general }}</p>
          <p class="text-[#2A8AD4] font-medium mt-2">
            💡 {{ place.informacion_completa.horarios_lugar.mejor_momento }}
          </p>
        </div>
      </div>

      <div class="pb-4 border-b border-[#3A3E4D]/20">
        <div class="flex items-center gap-2 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h4 class="font-medium">Costos</h4>
        </div>
        <div class="space-y-1 text-sm text-[#A8BBCF]">
          <p>{{ place.informacion_completa.costos_referenciales.entrada }}</p>
          <p v-if="place.informacion_completa.costos_referenciales.servicios_adicionales">
            {{ place.informacion_completa.costos_referenciales.servicios_adicionales }}
          </p>
          <p class="text-xs italic mt-2 text-gray-500">{{ place.informacion_completa.costos_referenciales.nota }}</p>
        </div>
      </div>

      <div class="pb-4 border-b border-[#3A3E4D]/20">
        <div class="flex items-center gap-2 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
          <h4 class="font-medium">Servicios</h4>
        </div>
        <div class="flex flex-wrap gap-2">
          <span
              v-for="servicio in place.informacion_completa.servicios_disponibles"
              :key="servicio"
              class="text-xs px-3 py-1 bg-[#0D1119] rounded-full"
          >
            {{ servicio }}
          </span>
        </div>
      </div>

      <div class="pb-4 border-b border-[#3A3E4D]/20">
        <div class="flex items-center gap-2 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
          <h4 class="font-medium">Accesibilidad</h4>
        </div>
        <div class="space-y-1 text-sm text-[#A8BBCF]">
          <p>♿ {{ place.informacion_completa.accesibilidad.apto_sillas_ruedas }}</p>
          <p>🚶 Dificultad: {{ place.informacion_completa.accesibilidad.dificultad_fisica }}</p>
        </div>
      </div>

      <div>
        <div class="flex items-center gap-2 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          <h4 class="font-medium">Mejor época</h4>
        </div>
        <div class="space-y-2 text-sm">
          <div class="flex items-center gap-2 text-green-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span>{{ place.informacion_completa.mejor_epoca.recomendada }}</span>
          </div>
          <div class="flex items-center gap-2 text-red-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span>{{ place.informacion_completa.mejor_epoca.evitar }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>