<script setup>
import { ref, computed } from 'vue';
import SearchInput from '@/features/explorer/components/ui/SearchInput.vue';
import ProfileButton from '@/features/explorer/components/ui/ProfileButton.vue';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import { useSearchStore } from '@/features/explorer/stores/search-store';

const { currentUser, logout, loading } = useUser();
const searchStore = useSearchStore();

const showDropdown = ref(false);

const userName = computed(() => {
  return currentUser.value?.name || currentUser.value?.email?.split('@')[0] || 'Usuario';
});

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const handleLogout = async () => {
  showDropdown.value = false;
  await logout();
};

const closeDropdown = () => {
  showDropdown.value = false;
};
</script>

<template>
  <header class="bg-gradient-to-r from-[#1C1F26] to-[#141822] border-b border-[#3A3E4D]/20 shadow-lg sticky top-0 z-50">
    <div class="container mx-auto px-4 py-3 flex items-center justify-between">
      <!-- Logo -->
      <div class="flex items-center">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C1F26] to-[#141822] border border-[#3A3E4D]/20 shadow-lg flex items-center justify-center overflow-hidden relative mr-2">
          <div class="absolute -top-10 -left-10 w-16 h-16 bg-[#5E3B71]/30 blur-xl rounded-full"></div>
          <div class="absolute -bottom-10 -right-10 w-16 h-16 bg-[#2A8AD4]/20 blur-xl rounded-full"></div>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#A8BBCF] relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <h1 class="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#A8BBCF] via-[#E2E8F0] to-[#A8BBCF]">JHON'S Routes</h1>
      </div>

      <!-- Search Desktop -->
      <div class="hidden md:flex flex-1 max-w-2xl mx-4">
        <SearchInput
            v-model="searchStore.searchQuery"
            @search="searchStore.handleSearch"
            placeholder="Hola, ¿a dónde vamos?"
        />
      </div>

      <!-- Profile Section con Dropdown -->
      <div class="relative">
        <button
            @click="toggleDropdown"
            class="flex items-center space-x-2 px-4 py-2 bg-[#141822] hover:bg-[#1A1F2E] rounded-lg border border-[#3A3E4D]/50 transition-all"
        >
          <div class="w-8 h-8 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center">
            <span class="text-sm font-bold text-white">{{ userName.charAt(0).toUpperCase() }}</span>
          </div>
          <span class="text-sm text-[#A8BBCF]">{{ userName }}</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#A8BBCF] transition-transform" :class="{ 'rotate-180': showDropdown }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <transition
            enter-active-class="transition ease-out duration-100"
            enter-from-class="transform opacity-0 scale-95"
            enter-to-class="transform opacity-100 scale-100"
            leave-active-class="transition ease-in duration-75"
            leave-from-class="transform opacity-100 scale-100"
            leave-to-class="transform opacity-0 scale-95"
        >
          <div
              v-if="showDropdown"
              v-click-outside="closeDropdown"
              class="absolute right-0 mt-2 w-48 rounded-lg bg-[#1C1F26] border border-[#3A3E4D]/20 shadow-xl overflow-hidden"
          >
            <button
                @click="handleLogout"
                :disabled="loading"
                class="w-full px-4 py-3 flex items-center space-x-3 hover:bg-[#232730] transition-colors text-left"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#A8BBCF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span class="text-[#A8BBCF] text-sm">Cerrar sesión</span>
              <div v-if="loading" class="ml-auto">
                <svg class="animate-spin h-4 w-4 text-[#A8BBCF]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            </button>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
</style>