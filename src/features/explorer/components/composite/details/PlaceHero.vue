<script setup>
import { useRouter } from 'vue-router';

defineProps({
  place: {
    type: Object,
    required: true
  }
});

const router = useRouter();
</script>

<template>
  <div class="relative h-[60vh] min-h-[500px] overflow-hidden">
    <img
        :src="place.vista_previa.imagen_principal"
        :alt="place.nombre"
        class="w-full h-full object-cover"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>

    <div class="absolute top-0 left-0 right-0 p-4 md:p-6">
      <button
          @click="router.back()"
          class="inline-flex items-center gap-2 px-4 py-2 bg-black/30 backdrop-blur-md rounded-full hover:bg-black/50 transition-all border border-white/10"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        <span class="hidden sm:inline">Regresar</span>
      </button>
    </div>

    <div class="absolute bottom-0 left-0 right-0 p-6 md:p-8">
      <div class="max-w-7xl mx-auto">
        <div class="mb-2">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#2A8AD4]/20 text-[#2A8AD4] backdrop-blur-sm">
            {{ place.vista_previa.highlight }}
          </span>
        </div>
        <h1 class="text-4xl md:text-6xl font-bold mb-4">{{ place.nombre }}</h1>

        <div class="flex flex-wrap items-center gap-6 text-sm md:text-base">
          <div class="flex items-center gap-2">
            <div class="flex items-center">
              <svg v-for="i in 5" :key="i" xmlns="http://www.w3.org/2000/svg"
                   class="h-5 w-5"
                   :class="i <= Math.floor(place.vista_previa.calificacion) ? 'text-[#F4B740]' : 'text-gray-600'"
                   fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
            </div>
            <span class="font-semibold">{{ place.vista_previa.calificacion }}</span>
            <span class="text-gray-400">({{ place.vista_previa.total_reseñas }} reseñas)</span>
          </div>

          <div class="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span>{{ place.vista_previa.tiempo_estimado }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>