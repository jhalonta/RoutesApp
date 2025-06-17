<script setup>
defineProps({
  place: {
    type: Object,
    required: true
  }
});

const openInMaps = (link) => {
  if (link) {
    window.open(link, '_blank');
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="bg-[#1C1F26] rounded-2xl overflow-hidden border border-[#3A3E4D]/20">
      <div class="h-96 bg-[#0D1119]">
        <iframe
            :src="`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${place.informacion_completa.ubicacion.latitud},${place.informacion_completa.ubicacion.longitud}&zoom=14`"
            class="w-full h-full"
            style="border:0;"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>

      <div class="p-6 space-y-4">
        <div class="flex items-start gap-3">
          <div class="p-2 bg-[#2A8AD4]/10 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          <div>
            <h4 class="font-semibold mb-1">Dirección</h4>
            <p class="text-[#A8BBCF]">{{ place.informacion_completa.ubicacion.direccion }}</p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div class="p-2 bg-[#2A8AD4]/10 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
          </div>
          <div>
            <h4 class="font-semibold mb-1">Cómo llegar</h4>
            <p class="text-[#A8BBCF]">{{ place.informacion_completa.ubicacion.como_llegar }}</p>
          </div>
        </div>

        <button
            @click="openInMaps(place.informacion_completa.ubicacion.google_maps_link)"
            class="w-full mt-4 py-3 bg-[#2A8AD4] hover:bg-[#2A8AD4]/80 rounded-xl transition-all flex items-center justify-center gap-2 font-medium"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
          </svg>
          Abrir en Google Maps
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>