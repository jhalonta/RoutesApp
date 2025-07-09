<script setup>
import { watch } from 'vue';
import { useRouter } from 'vue-router';
import TravelStyleCard from '@/features/explorer/components/ui/TravelStyleCard.vue';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: true
  },
  travelStyle: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['toggleSidebar']);

const router = useRouter();

watch(() => props.travelStyle.showModal.value, (show) => {
  document.body.style.overflow = show ? 'hidden' : '';
});

const toggleSidebar = () => emit('toggleSidebar');

const navigateToHistory = () => {
  router.push('/history');
};

const navigateToFavorites = () => {
  router.push('/favorites');
};
</script>

<template>
  <div :class="['hidden lg:block fixed top-[61px] left-0 bottom-0 z-40 bg-[#1C1F26] border-r border-[#3A3E4D]/20 overflow-y-auto transition-all duration-300', isOpen ? 'w-72' : 'w-20']">
    <div class="flex flex-col h-full">
      <!-- Header -->
      <div :class="['p-4 border-b border-[#3A3E4D]/20 flex items-center transition-all', isOpen ? 'justify-between' : 'justify-center']">
        <h3 :class="`font-medium text-[#C7B8E0] ${isOpen ? 'block' : 'hidden'}`">Navegación</h3>
        <button @click="toggleSidebar" class="p-1 rounded-md hover:bg-[#141822] text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path v-if="isOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- Nav Links -->
      <div class="p-4 space-y-2">
        <a
            @click="navigateToHistory"
            class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Historial</span>
        </a>
        <a
            @click="navigateToFavorites"
            class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Mis favoritos</span>
        </a>
      </div>

      <div class="border-b border-[#3A3E4D]/20 my-2"></div>

      <!-- Travel Style Section -->
      <div v-if="isOpen" class="p-4 mt-auto">
        <h2 class="font-medium text-[#C7B8E0] mb-1">Elige tu estilo de recorrido</h2>
        <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>

        <TravelStyleCard
            :title="travelStyle.styleTitle.value"
            :description="travelStyle.styleDescription.value"
            :has-preferences="travelStyle.hasPreferences.value"
            :icon="travelStyle.styleIcon.value"
            :color="travelStyle.styleColor.value"
            @click="travelStyle.openModal"
            class="mt-2"
        />
      </div>
    </div>
  </div>

  <div class="hidden lg:block" :class="isOpen ? 'w-72' : 'w-20'"></div>
</template>

<style scoped>
.transition-all {
  transition-property: all;
}
</style>