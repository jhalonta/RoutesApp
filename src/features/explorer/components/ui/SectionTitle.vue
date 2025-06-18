<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: 'purple',
    validator: (value) => ['purple', 'blue', 'emerald', 'pink', 'amber', 'teal'].includes(value)
  }
});

const gradientClass = computed(() => `bg-gradient-to-b from-${props.color}-500 to-${props.color}-600`);
const shadowClass = computed(() => `shadow-${props.color}-500/50`);
</script>

<template>
  <div class="flex items-center gap-3 mb-6">
    <div :class="['w-1 h-8 rounded-full shadow-lg', gradientClass, shadowClass]"></div>
    <h3 class="text-2xl font-semibold text-white">
      {{ title }}
      <span v-if="subtitle" class="text-base font-normal text-gray-500 ml-2">{{ subtitle }}</span>
    </h3>
  </div>
</template>

<style scoped>

</style>