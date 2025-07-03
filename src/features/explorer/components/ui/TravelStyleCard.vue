<script setup>
defineProps({
  title: {
    type: String,
    default: 'Sin preferencias'
  },
  description: {
    type: String,
    default: 'Personaliza tus preferencias'
  },
  hasPreferences: {
    type: Boolean,
    default: false
  },
  icon: {
    type: String,
    default: '❓'
  },
  color: {
    type: String,
    default: '#2A8AD4'
  }
});

defineEmits(['click']);
</script>

<template>
  <div
      @click="$emit('click')"
      class="rounded-lg bg-[#141822]/50 p-3 flex items-center justify-between cursor-pointer hover:bg-[#141822]/70 transition-all"
      :class="{ 'ring-2 ring-[#7F63A0]/50': !hasPreferences }"
  >
    <div class="flex items-center">
      <div
          class="w-10 h-10 rounded-lg flex items-center justify-center mr-3 text-2xl"
          :style="{ backgroundColor: `${color}20` }"
      >
        {{ icon }}
      </div>
      <div>
        <h3 class="font-medium text-[#E2E8F0]">{{ title }}</h3>
        <p class="text-xs text-[#A8BBCF]">{{ description }}</p>
      </div>
    </div>
    <button type="button" class="p-2 bg-[#5E3B71]/20 rounded-lg hover:bg-[#5E3B71]/30 transition-all">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
</style>