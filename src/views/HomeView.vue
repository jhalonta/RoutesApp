<script setup>
import { ref, onMounted, watch } from 'vue';
import Header from '@/features/explorer/components/composite/home/Header.vue';
import Sidebar from '@/features/explorer/components/composite/home/Sidebar.vue';
import RecentDestinations from '@/features/explorer/components/composite/home/RecentDestinations.vue';
import RecommendedPlaces from '@/features/explorer/components/composite/home/RecommendedPlaces.vue';
import MobileNavigation from '@/features/explorer/components/composite/home/MobileNavigation.vue';
import SearchInput from '@/features/explorer/components/ui/SearchInput.vue';
import TravelStyleCard from '@/features/explorer/components/ui/TravelStyleCard.vue';
import PreferencesModal from '@/features/explorer/components/composite/home/PreferencesModal.vue';
import { useCategories } from '@/features/explorer/hooks/use-categories';
import { useSearchStore } from '@/features/explorer/stores/search-store';
import { useTravelStyle } from '@/features/explorer/hooks/use-travel-style';
import { logInfo } from '@/utils/logger';

const { categories } = useCategories();
const searchStore = useSearchStore();
const sidebarOpen = ref(true);

const travelStyle = useTravelStyle();

watch(() => travelStyle.showModal.value, (show) => {
  document.body.style.overflow = show ? 'hidden' : '';
});

onMounted(() => {
  logInfo("Vista Home cargada");
});

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};
</script>

<template>
  <div class="min-h-screen bg-[#0D1119] text-[#E2E8F0] flex flex-col">
    <!-- Header -->
    <Header />

    <!-- Mobile Search -->
    <div class="md:hidden px-4 pt-4 pb-6">
      <SearchInput
          v-model="searchStore.searchQuery"
          @search="searchStore.handleSearch"
          placeholder="Hola, ¿a dónde vamos?"
          class="w-full"
      />
    </div>

    <!-- TravelStyleCard Mobile -->
    <div class="lg:hidden px-4 pb-4">
      <h2 class="font-medium text-[#C7B8E0] mb-1">Elige tu estilo de recorrido</h2>
      <p class="text-sm text-[#A8BBCF] mb-3">Personaliza tu experiencia turística</p>

      <TravelStyleCard
          :title="travelStyle.styleTitle"
          :description="travelStyle.styleDescription"
          :has-preferences="travelStyle.hasPreferences"
          :icon="travelStyle.styleIcon"
          :color="travelStyle.styleColor"
          @click="travelStyle.openModal"
      />
    </div>

    <div class="flex-1 flex pb-16 md:pb-0">
      <!-- Sidebar -->
      <Sidebar
          :is-open="sidebarOpen"
          :travel-style="travelStyle"
          @toggle-sidebar="toggleSidebar"
      />

      <!-- Main Content -->
      <div class="flex-1 overflow-y-auto p-6">
        <div class="max-w-7xl mx-auto">
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div class="xl:col-span-2 space-y-6">
              <!-- Recommended Places -->
              <RecommendedPlaces />
            </div>

            <!-- Recent Destinations -->
            <div class="h-fit sticky top-0">
              <RecentDestinations />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation (Mobile) -->
    <MobileNavigation class="fixed bottom-0 left-0 right-0 z-50 md:hidden" />

    <!-- Preferences Modal -->
    <PreferencesModal
        v-model="travelStyle.showModal.value"
        :sidebar-width="sidebarOpen ? 'w-72' : 'w-40'"
        @save-preferences="travelStyle.save"
    />
  </div>
</template>

<style scoped>
@keyframes pulse-subtle {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.2; }
}

.bg-gradient-to-b, .bg-gradient-to-l, .bg-gradient-to-tr {
  animation: pulse-subtle 8s infinite ease-in-out;
}

input, button {
  transition: all 0.2s ease-in-out;
}

input:focus {
  box-shadow: 0 0 0 1px rgba(127, 99, 160, 0.3);
}

button:active:not(:disabled) {
  transform: scale(0.98);
}
</style>