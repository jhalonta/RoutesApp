<script setup>
import { useTransport } from '@/features/explorer/hooks/use-transport';

const { transportTypes } = useTransport();
</script>

<template>
  <section class="lg:hidden px-4 pt-4 space-y-4">
    <!-- Transport Types -->
    <div>
      <h2 class="font-medium text-[#C7B8E0] mb-2">Elige tu forma de viajar</h2>
      <div class="grid grid-cols-4 gap-3">
        <div
            v-for="t in transportTypes"
            :key="t.id"
            class="flex flex-col items-center p-2 bg-[#1C1F26] rounded-lg"
        >
          <div :class="`w-10 h-10 ${t.color} rounded-full flex items-center justify-center`">
            <svg class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path v-if="t.icon==='person-walking'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM12 14l9-5-9-5-9 5 9 5z"/>
              <path v-if="t.icon==='car'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 100-4 2 2 0 000 4zM19 17a2 2 0 100-4 2 2 0 000 4zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1"/>
              <path v-if="t.icon==='bicycle'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2H15"/>
              <path v-if="t.icon==='users'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
            </svg>
          </div>
          <span class="text-xs mt-1 text-center text-[#A8BBCF]">{{ t.name }}</span>
        </div>
      </div>
    </div>

    <!-- Commute -->
    <div class="space-y-2">
      <h2 class="font-medium text-[#C7B8E0]">Elige tu estilo de recorrido</h2>
      <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>
      <div class="rounded-lg bg-[#141822]/50 p-3 flex items-center justify-between">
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
  </section>
</template>

<style scoped>
</style>
