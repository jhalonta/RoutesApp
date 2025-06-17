<script setup>
import { ref, computed } from 'vue';
import { logInfo, logError } from '@/utils/logger';

const props = defineProps({
  place: {
    type: Object,
    required: true
  }
});

const showCommentForm = ref(false);
const isSubmittingComment = ref(false);
const currentCommentPage = ref(1);
const showAllComments = ref(false);
const commentsPerPage = 10;

const newComment = ref({
  rating: 5,
  comment: ''
});

const totalComments = computed(() => {
  return props.place?.comentarios?.length || 0;
});

const paginatedComments = computed(() => {
  if (!props.place?.comentarios) return [];

  if (!showAllComments.value) {
    return props.place.comentarios.slice(0, 3);
  }

  const start = 0;
  const end = currentCommentPage.value * commentsPerPage;
  return props.place.comentarios.slice(start, end);
});

const hasMoreComments = computed(() => {
  if (!props.place?.comentarios) return false;
  return props.place.comentarios.length > paginatedComments.value.length;
});

const loadMoreComments = () => {
  if (!showAllComments.value) {
    showAllComments.value = true;
  } else {
    currentCommentPage.value++;
  }
};

const submitComment = async () => {
  if (!newComment.value.comment.trim()) return;

  isSubmittingComment.value = true;
  try {
    logInfo('Enviando comentario...');

    await new Promise(resolve => setTimeout(resolve, 1500));

    newComment.value = { rating: 5, comment: '' };
    showCommentForm.value = false;

    logInfo('Comentario enviado exitosamente');
  } catch (error) {
    logError(`Error al enviar comentario: ${error.message}`);
  } finally {
    isSubmittingComment.value = false;
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold">Reseñas ({{ totalComments }})</h2>
      <button
          @click="showCommentForm = true"
          class="px-4 py-2 bg-[#2A8AD4] hover:bg-[#2A8AD4]/80 rounded-xl transition-all flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Agregar reseña
      </button>
    </div>

    <div v-if="showCommentForm" class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
      <h3 class="text-lg font-semibold mb-4">Tu reseña</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-2">Calificación</label>
          <div class="flex gap-2">
            <button
                v-for="i in 5"
                :key="i"
                @click="newComment.rating = i"
                class="p-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg"
                   class="h-8 w-8 transition-colors"
                   :class="i <= newComment.rating ? 'text-[#F4B740]' : 'text-gray-600'"
                   fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium mb-2">Comentario</label>
          <textarea
              v-model="newComment.comment"
              rows="4"
              class="w-full px-4 py-3 bg-[#0D1119] border border-[#3A3E4D]/20 rounded-xl focus:border-[#2A8AD4] focus:outline-none resize-none"
              placeholder="Comparte tu experiencia..."
          ></textarea>
        </div>

        <div class="flex gap-3 justify-end">
          <button
              @click="showCommentForm = false"
              class="px-4 py-2 text-[#A8BBCF] hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
              @click="submitComment"
              :disabled="!newComment.comment.trim() || isSubmittingComment"
              class="px-4 py-2 bg-[#2A8AD4] hover:bg-[#2A8AD4]/80 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="isSubmittingComment" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isSubmittingComment ? 'Enviando...' : 'Enviar' }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="paginatedComments.length > 0" class="space-y-4">
      <div v-for="comentario in paginatedComments" :key="`${comentario.usuario}-${comentario.fecha}`"
           class="bg-[#1C1F26] rounded-2xl p-6 border border-[#3A3E4D]/20">
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-[#2A8AD4]/20 rounded-full flex items-center justify-center">
              <span class="text-[#2A8AD4] font-semibold">{{ comentario.usuario.charAt(0).toUpperCase() }}</span>
            </div>
            <div>
              <p class="font-semibold">{{ comentario.usuario }}</p>
              <p class="text-sm text-[#A8BBCF]">{{ comentario.fecha }}</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <svg v-for="i in 5" :key="i" xmlns="http://www.w3.org/2000/svg"
                 class="h-4 w-4"
                 :class="i <= comentario.calificacion ? 'text-[#F4B740]' : 'text-gray-600'"
                 fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
            </svg>
          </div>
        </div>
        <p class="text-[#A8BBCF]">{{ comentario.comentario }}</p>
      </div>

      <div v-if="hasMoreComments" class="text-center mt-6">
        <button
            @click="loadMoreComments"
            class="px-6 py-3 bg-[#1C1F26] hover:bg-[#2A8AD4]/10 border border-[#3A3E4D]/20 rounded-xl transition-all"
        >
          Ver más reseñas ({{ totalComments - paginatedComments.length }} restantes)
        </button>
      </div>
    </div>

    <div v-else class="bg-[#1C1F26] rounded-2xl p-12 border border-[#3A3E4D]/20 text-center">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
      </svg>
      <p class="text-[#A8BBCF]">Aún no hay reseñas para este lugar</p>
      <p class="text-sm text-[#A8BBCF] mt-2">¡Sé el primero en compartir tu experiencia!</p>
    </div>
  </div>
</template>

<style scoped>

</style>