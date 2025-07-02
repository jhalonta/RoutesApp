<script setup>
import { toRef, onMounted } from 'vue';
import { useComments } from '@/features/explorer/hooks/use-comments';

const props = defineProps({
  place: {
    type: Object,
    required: true
  }
});

const placeId = toRef(props.place, 'id');

const {
  userComment,
  currentUser,
  totalComments,
  displayedComments,
  hasMoreComments,

  isLoadingComments,
  isLoadingMore,
  isSubmittingComment,
  showCommentForm,
  isEditingComment,

  newComment,

  loadComments,
  loadMoreComments,
  submitComment,
  editComment,
  deleteComment,
  markAsHelpful,
  cancelForm,
  formatDate
} = useComments(placeId);

onMounted(() => {
  if (props.place?.id) {
    loadComments();
  }
});

const handleDeleteComment = () => {
  if (confirm('¿Estás seguro de eliminar tu reseña?')) {
    deleteComment();
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold">Reseñas ({{ totalComments }})</h2>
      <button
          v-if="currentUser && !userComment"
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
      <h3 class="text-lg font-semibold mb-4">{{ isEditingComment ? 'Editar reseña' : 'Tu reseña' }}</h3>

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
              @click="cancelForm"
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
            <span>{{ isSubmittingComment ? 'Guardando...' : (isEditingComment ? 'Actualizar' : 'Publicar') }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="isLoadingComments" class="flex justify-center py-8">
      <svg class="animate-spin h-8 w-8 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <div v-else-if="displayedComments.length > 0" class="space-y-4">
      <div v-for="comentario in displayedComments"
           :key="comentario.id"
           class="bg-[#1C1F26] rounded-2xl p-6 border transition-all"
           :class="comentario.isUserComment ? 'border-[#2A8AD4]/50 ring-2 ring-[#2A8AD4]/20' : 'border-[#3A3E4D]/20'">

        <div v-if="comentario.isUserComment" class="flex items-center gap-2 mb-3">
          <span class="text-sm font-medium text-[#2A8AD4]">Tu reseña</span>
          <div class="flex gap-2 ml-auto">
            <button
                @click="editComment"
                class="p-2 text-[#A8BBCF] hover:text-white hover:bg-[#2A8AD4]/10 rounded-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </button>
            <button
                @click="handleDeleteComment"
                class="p-2 text-[#A8BBCF] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-[#2A8AD4]/20 rounded-full flex items-center justify-center">
              <span class="text-[#2A8AD4] font-semibold">{{ comentario.userName?.charAt(0)?.toUpperCase() || 'U' }}</span>
            </div>
            <div>
              <p class="font-semibold">{{ comentario.userName || 'Usuario' }}</p>
              <p class="text-sm text-[#A8BBCF]">{{ formatDate(comentario.createdAt) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <svg v-for="i in 5" :key="i" xmlns="http://www.w3.org/2000/svg"
                 class="h-4 w-4"
                 :class="i <= comentario.rating ? 'text-[#F4B740]' : 'text-gray-600'"
                 fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
            </svg>
          </div>
        </div>

        <p class="text-[#A8BBCF] mb-4">{{ comentario.comment }}</p>

        <div v-if="!comentario.isUserComment" class="flex items-center gap-4 pt-3 border-t border-[#3A3E4D]/20">
          <button
              @click="markAsHelpful(comentario.id)"
              class="text-sm text-[#A8BBCF] hover:text-white flex items-center gap-2 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
            </svg>
            <span>Útil ({{ comentario.helpful || 0 }})</span>
          </button>
        </div>
      </div>

      <div v-if="hasMoreComments" class="text-center mt-6">
        <button
            @click="loadMoreComments"
            :disabled="isLoadingMore"
            class="px-6 py-3 bg-[#1C1F26] hover:bg-[#2A8AD4]/10 border border-[#3A3E4D]/20 rounded-xl transition-all flex items-center gap-2 mx-auto disabled:opacity-50"
        >
          <svg v-if="isLoadingMore" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>{{ isLoadingMore ? 'Cargando...' : 'Ver más reseñas' }}</span>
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