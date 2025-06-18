<script setup>
defineProps({
  isSelected: {
    type: Boolean,
    default: false
  },
  label: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: ''
  },
  emoji: {
    type: String,
    default: ''
  },
  iconColor: {
    type: String,
    default: '#ffffff'
  },
  gradient: {
    type: String,
    default: ''
  },
  overlayGradient: {
    type: String,
    default: ''
  },
  activeGradient: {
    type: String,
    default: ''
  },
  showOverlay: {
    type: Boolean,
    default: true
  },
  showIndicator: {
    type: Boolean,
    default: true
  }
});

defineEmits(['click']);
</script>

<template>
  <button
      @click="$emit('click')"
      :class="[
      'relative p-6 rounded-2xl border-2 transition-all duration-300 group overflow-hidden transform hover:scale-105',
      isSelected
        ? `bg-gradient-to-br border-white/20 shadow-2xl ${activeGradient}`
        : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
    ]"
  >
    <div
        v-if="isSelected && showOverlay"
        :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', overlayGradient || gradient]"
    ></div>

    <slot name="content">
      <div v-if="icon" class="w-12 h-12 mb-3 mx-auto transition-all duration-300 relative z-10"
           :style="{
             color: isSelected ? '#ffffff' : iconColor,
             transform: isSelected ? 'scale(1.1)' : 'scale(1)'
           }"
           v-html="icon">
      </div>

      <div v-if="emoji" class="text-3xl mb-2 relative z-10 transform transition-transform duration-300 group-hover:scale-110">
        {{ emoji }}
      </div>

      <div :class="[
        'text-sm font-medium transition-all duration-300 relative z-10',
        isSelected ? 'text-white' : 'text-gray-300 group-hover:text-white'
      ]">
        {{ label }}
      </div>
    </slot>

    <div v-if="isSelected && showIndicator" class="absolute top-2 right-2 w-2 h-2 bg-white rounded-full animate-pulse"></div>
  </button>
</template>

<style scoped>

</style>