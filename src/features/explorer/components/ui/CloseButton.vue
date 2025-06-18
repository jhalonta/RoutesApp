<script setup>
defineProps({
  title: {
    type: String,
    default: 'Ocultar preferencias'
  }
});

defineEmits(['click']);
</script>

<template>
  <button
      @click="$emit('click')"
      class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-24 bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center hover:from-gray-800/90 hover:to-gray-700/90 hover:border-white/20 transition-all duration-300 group shadow-2xl hover:shadow-white/10"
      :title="title"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white/60 group-hover:text-white transition-all duration-300 group-hover:transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
    </svg>
  </button>
</template>

<style scoped>

</style>