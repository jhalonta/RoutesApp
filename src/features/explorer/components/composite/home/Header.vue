<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import SearchInput from '@/features/explorer/components/ui/SearchInput.vue';
import ProfileButton from '@/features/explorer/components/ui/ProfileButton.vue';
import ProfileDialog from './ProfileDialog.vue';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import { useSearchStore } from '@/features/explorer/stores/search-store';
import { useClickOutside } from '@/features/explorer/hooks/use-click-outside';

const { currentUser, logout, loading } = useUser();
const searchStore = useSearchStore();
const router = useRouter();

const showDropdown = ref(false);
const showProfileDialog = ref(false);
const dropdownRef = ref(null);

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const goToProfile = () => {
  showDropdown.value = false;
  showProfileDialog.value = true;
};

const handleLogout = async () => {
  showDropdown.value = false;
  await logout();
};

useClickOutside(dropdownRef, () => {
  showDropdown.value = false;
});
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

      <!-- Profile Section -->
      <div ref="dropdownRef">
        <ProfileButton
            :user="currentUser"
            :show-dropdown="showDropdown"
            :loading="loading"
            @toggle="toggleDropdown"
            @profile="goToProfile"
            @logout="handleLogout"
        />
      </div>
    </div>
  </header>

  <!-- Profile Dialog -->
  <ProfileDialog v-model="showProfileDialog" />
</template>

<style scoped>
</style>