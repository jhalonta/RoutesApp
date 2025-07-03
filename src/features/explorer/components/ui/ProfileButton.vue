<script setup>
import { computed } from 'vue';

const props = defineProps({
  user: {
    type: Object,
    default: () => ({})
  },
  showDropdown: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
});

defineEmits(['toggle', 'profile', 'logout']);

const displayName = computed(() => {
  if (!props.user) return 'Usuario';
  return props.user.displayName || props.user.name || props.user.email?.split('@')[0] || 'Usuario';
});

const userInitial = computed(() => {
  return displayName.value.charAt(0).toUpperCase();
});
</script>

<template>
  <div class="relative">
    <button
        @click="$emit('toggle')"
        class="flex items-center space-x-2 px-4 py-2 bg-[#141822] hover:bg-[#1A1F2E] rounded-lg border border-[#3A3E4D]/50 transition-all"
    >
      <div class="w-8 h-8 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center flex-shrink-0">
        <span class="text-sm font-bold text-white">{{ userInitial }}</span>
      </div>
      <span class="text-sm text-[#A8BBCF] whitespace-nowrap">{{ displayName }}</span>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#A8BBCF] transition-transform flex-shrink-0" :class="{ 'rotate-180': showDropdown }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
          class="absolute right-0 mt-2 w-48 rounded-lg bg-[#1C1F26] border border-[#3A3E4D]/20 shadow-xl overflow-hidden"
      >
        <button
            @click="$emit('profile')"
            class="w-full px-4 py-3 flex items-center space-x-3 hover:bg-[#232730] transition-colors text-left"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#A8BBCF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span class="text-[#A8BBCF] text-sm">Mi Perfil</span>
        </button>

        <div class="h-px bg-[#3A3E4D]/20"></div>

        <button
            @click="$emit('logout')"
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
</template>

<style scoped>
</style>