<script setup>
import { ref, onMounted } from 'vue';
import Header from '@/features/explorer/components/composite/Header.vue';
import Sidebar from '@/features/explorer/components/composite/Sidebar.vue';
import MapView from '@/features/explorer/components/composite/MapView.vue';
import RecentDestinations from '@/features/explorer/components/composite/RecentDestinations.vue';
import RecommendedPlaces from '@/features/explorer/components/composite/RecommendedPlaces.vue';
import CategoryFilter from '@/features/explorer/components/composite/CategoryFilter.vue';
import MobileTransport from '@/features/explorer/components/composite/MobileTransport.vue';
import MobileNavigation from '@/features/explorer/components/composite/MobileNavigation.vue';
import SearchInput from '@/features/explorer/components/ui/SearchInput.vue';
import { useCategories } from '@/features/explorer/hooks/use-categories';
import { useSearch } from '@/features/explorer/hooks/use-search';
import { logInfo } from '@/utils/logger';

const { activeCategory, setActiveCategory, categories } = useCategories();
const { searchQuery, handleSearch } = useSearch();
const sidebarOpen = ref(true);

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
    <div class="md:hidden px-4 pt-4 pb-2">
      <SearchInput
          v-model="searchQuery"
          @search="handleSearch"
          placeholder="Hola, ¿a dónde vamos?"
          class="w-full"
      />
    </div>

    <!-- Mobile Transport Section -->
    <MobileTransport />

    <div class="flex-1 flex">
      <!-- Sidebar -->
      <Sidebar :is-open="sidebarOpen" @toggle-sidebar="toggleSidebar" />

      <!-- Main Content -->
      <div class="flex-1 overflow-y-auto p-6">
        <div class="max-w-7xl mx-auto">
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <!-- Map -->
            <div class="xl:col-span-2">
              <!-- Ya no necesitamos pasar isLoaded porque el componente lo maneja internamente -->
              <MapView />
            </div>

            <!-- Recent Destinations -->
            <RecentDestinations />
          </div>

          <!-- Category Filter -->
          <CategoryFilter
              :categories="categories"
              :active-category="activeCategory"
              @set-category="setActiveCategory"
          />

          <!-- Recommended Places -->
          <RecommendedPlaces />
        </div>
      </div>
    </div>

    <!-- Bottom Navigation (Mobile) -->
    <MobileNavigation />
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