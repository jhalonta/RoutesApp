<script setup>
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useTravelStyle } from '@/features/explorer/hooks/use-travel-style';
import TravelStyleCard from '@/features/explorer/components/ui/TravelStyleCard.vue';
import PreferencesModal from './PreferencesModal.vue';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['toggleSidebar']);

const router = useRouter();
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

const toggleSidebar = () => emit('toggleSidebar');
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
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Recientes</span>
        </a>
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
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
            :title="styleTitle"
            :description="styleDescription"
            :has-preferences="hasPreferences"
            :icon="styleIcon"
            :color="styleColor"
            @click="openModal"
            class="mt-2"
        />
      </div>
    </div>
  </div>

  <div class="hidden lg:block" :class="isOpen ? 'w-72' : 'w-20'"></div>

  <PreferencesModal
      v-model="showModal"
      :sidebar-width="isOpen ? 'w-72' : 'w-40'"
      @save-preferences="save"
  />
</template>

<style scoped>
.transition-all {
  transition-property: all;
}
</style>