<script setup>
import { computed } from 'vue';

const props = defineProps({
  place: {
    type: Object,
    required: true
  }
});

const getYouTubeId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
  return match ? match[1] : null;
};

const youtubeVideoId = computed(() => {
  return getYouTubeId(props.place?.informacion_completa?.video_recomendado);
});
</script>

<template>
  <div class="space-y-6">
    <div class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
      <h2 class="text-2xl font-bold mb-6">¿Qué hacer aquí?</h2>
      <div class="grid md:grid-cols-2 gap-4">
        <div v-for="(actividad, index) in place.informacion_completa.que_hacer" :key="index"
             class="flex items-center gap-3 p-4 bg-[#0D1119] rounded-xl hover:bg-[#141822] transition-all">
          <div class="p-2 bg-[#2A8AD4]/10 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <span class="text-[#E2E8F0]">{{ actividad }}</span>
        </div>
      </div>
    </div>

    <div v-if="youtubeVideoId" class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
      <h3 class="text-xl font-semibold mb-4">Video del lugar</h3>
      <div class="aspect-video rounded-xl overflow-hidden bg-[#0D1119]">
        <iframe
            :src="`https://www.youtube.com/embed/${youtubeVideoId}`"
            class="w-full h-full"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
        ></iframe>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>