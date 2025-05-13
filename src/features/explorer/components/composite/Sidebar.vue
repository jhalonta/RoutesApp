<script setup>
import { useRouter } from 'vue-router';
import { useTransport } from '@/features/explorer/hooks/use-transport';
import { useUser } from '@/features/explorer/hooks/use-user';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['toggleSidebar']);

const router = useRouter();
const { transportTypes } = useTransport();
const { currentUser } = useUser();

const goToProfile = () => {
  router.push('/profile');
};

const toggleSidebar = () => {
  emit('toggleSidebar');
};
</script>

<template>
  <div :class="['hidden lg:block fixed top-[61px] left-0 bottom-0 z-40 bg-[#1C1F26] border-r border-[#3A3E4D]/20 overflow-y-auto transition-all duration-300', isOpen ? 'w-72' : 'w-20']">
    <div class="flex flex-col h-full">
      <!-- Sidebar Header -->
      <div :class="['p-4 border-b border-[#3A3E4D]/20 flex items-center transition-all', isOpen ? 'justify-between' : 'justify-center']">
        <h3 :class="`font-medium text-[#C7B8E0] ${isOpen ? 'block' : 'hidden'}`">Navegación</h3>
        <button @click="toggleSidebar" class="p-1 rounded-md hover:bg-[#141822] text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path v-if="isOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- Search Mobile inside Sidebar -->
      <div class="lg:hidden p-4 border-b border-[#3A3E4D]/20">
        <div class="relative w-full">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
              type="text"
              class="w-full py-2 pl-10 pr-4 bg-[#141822] border border-[#3A3E4D]/50 rounded-lg focus:ring-[#7F63A0] focus:border-[#7F63A0] text-[#E2E8F0] placeholder-[#6A7280] transition-all"
              placeholder="Buscar..."
          />
        </div>
      </div>

      <!-- Navigation Links -->
      <div class="p-4 space-y-2">
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Inicio</span>
        </a>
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
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Configuración</span>
        </a>
      </div>

      <!-- Divider -->
      <div class="border-b border-[#3A3E4D]/20 my-2"></div>

      <!-- Transport Types in Sidebar -->
      <div class="p-4">
        <h2 :class="`font-medium text-[#C7B8E0] mb-3 ${isOpen ? 'block' : 'hidden'}`">Elige tu forma de viajar</h2>
        <div :class="`${isOpen ? 'grid grid-cols-4 gap-2' : 'flex flex-col items-center space-y-4'}`">
          <div
              v-for="transport in transportTypes"
              :key="transport.id"
              class="flex flex-col items-center p-2 hover:bg-[#2A2D37] rounded-lg cursor-pointer transition-all"
          >
            <div :class="`${isOpen ? 'w-10 h-10' : 'w-12 h-12'} ${transport.color} rounded-full flex items-center justify-center transition-all`">
              <svg :class="`${isOpen ? 'h-5 w-5' : 'h-6 w-6'} text-white transition-all`" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path v-if="transport.icon==='person-walking'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM12 14l9-5-9-5-9 5 9 5z"/>
                <path v-if="transport.icon==='car'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 100-4 2 2 0 000 4zM19 17a2 2 0 100-4 2 2 0 000 4zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1"/>
                <path v-if="transport.icon==='bicycle'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2H15"/>
                <path v-if="transport.icon==='users'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
              </svg>
            </div>
            <span v-if="isOpen" class="text-xs mt-1 text-center">{{ transport.name }}</span>
          </div>
        </div>
      </div>

      <!-- Commute Section in Sidebar -->
      <div v-if="isOpen" class="p-4 mt-auto">
        <h2 class="font-medium text-[#C7B8E0] mb-1">Elige tu estilo de recorrido</h2>
        <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>
        <div class="rounded-lg bg-[#141822]/50 p-3 flex items-center justify-between mt-2">
          <div class="flex items-center">
            <div class="w-10 h-10 bg-[#2A8AD4]/20 rounded-lg flex items-center justify-center mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </div>
            <div>
              <h3 class="font-medium text-[#E2E8F0]">Aventurero</h3>
              <p class="text-xs text-[#A8BBCF]">35 min · 18 km</p>
            </div>
          </div>
          <button class="p-2 bg-[#5E3B71]/20 rounded-lg hover:bg-[#5E3B71]/30 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Spacer para mantener el diseño correcto cuando la sidebar está fija -->
  <div class="hidden lg:block" :class="isOpen ? 'w-72' : 'w-20'"></div>
</template>

<style scoped>
/* Asegura transición suave cuando cambia el ancho */
.transition-all {
  transition-property: all;
}
</style>
