<script setup>
import { useRouter } from 'vue-router';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import { useDestinations } from '@/features/explorer/hooks/use-destinations.js';
import { computed } from 'vue';

const router = useRouter();
const { currentUser } = useUser();
const { recentDestinations } = useDestinations();

const userName = computed(() => {
  return currentUser.value?.name || currentUser.value?.email?.split('@')[0] || 'Usuario';
});

const userEmail = computed(() => {
  return currentUser.value?.email || '';
});

const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase();
});

const goToProfile = () => {
  router.push('/profile');
};
</script>

<template>
  <div>
    <div class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 p-4 h-full">
      <h2 class="font-semibold text-xl text-[#E2E8F0] mb-4">Destinos recientes</h2>
      <div class="space-y-4">
        <div
            v-for="destination in recentDestinations"
            :key="destination.id"
            class="bg-[#141822]/50 p-3 rounded-lg flex items-center hover:bg-[#141822] cursor-pointer transition-all"
        >
          <div class="w-12 h-12 rounded-xl flex-shrink-0 bg-[#7F63A0]/20 flex items-center justify-center mr-4">
            <svg v-if="destination.icon==='shopping'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
            </svg>
            <svg v-if="destination.icon==='hospital'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            <svg v-if="destination.icon==='train'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"/>
            </svg>
          </div>
          <div class="flex-1">
            <h3 class="font-medium text-[#E2E8F0]">{{ destination.name }}</h3>
            <div class="flex items-center text-xs text-[#A8BBCF] mt-1">
              <span>{{ destination.distance }}</span><span class="mx-2">•</span><span>{{ destination.time }}</span>
            </div>
          </div>
          <button class="p-2 bg-[#5E3B71]/20 rounded-lg hover:bg-[#5E3B71]/30 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- PROFILE BOX -->
      <div class="mt-6 pt-6 border-t border-[#3A3E4D]/20">
        <h2 class="font-medium text-[#E2E8F0] mb-3">Tu perfil</h2>
        <div class="bg-gradient-to-r from-[#5E3B71]/20 to-[#2A8AD4]/20 p-4 rounded-xl border border-[#3A3E4D]/20">
          <div class="flex items-center">
            <div class="w-12 h-12 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center">
              <span class="text-lg font-bold text-white">{{ userInitial }}</span>
            </div>
            <div class="ml-4">
              <h3 class="font-medium text-[#E2E8F0]">{{ userName }}</h3>
              <p class="text-xs text-[#A8BBCF]">{{ userEmail }}</p>
            </div>
          </div>
          <button @click="goToProfile" class="w-full mt-4 flex items-center justify-center py-2 px-4 border border-[#3A3E4D]/50 rounded-lg text-[#E2E8F0] bg-[#141822] hover:bg-[#1A1F2E] transition-all">
            Editar perfil
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>