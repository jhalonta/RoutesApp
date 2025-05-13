<script setup>
defineProps({
  type: {
    type: String,
    default: 'button'
  },
  variant: {
    type: String,
    default: 'primary'
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  fullWidth: {
    type: Boolean,
    default: false
  }
});
</script>

<template>
  <button
      :type="type"
      :disabled="disabled || loading"
      :class="[
      'flex items-center justify-center py-2.5 px-4 border border-[#3A3E4D]/50 rounded-lg shadow-lg transition-all duration-300',
      fullWidth ? 'w-full' : '',
      variant === 'primary' ? 'text-[#E2E8F0] bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] hover:from-[#7F63A0] hover:to-[#2A8AD4] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1C1F26] focus:ring-[#7F63A0]' : '',
      variant === 'secondary' ? 'text-[#E2E8F0] bg-[#141822] hover:bg-[#1A1F2E]' : ''
    ]"
  >
    <div v-if="loading" class="animate-spin h-5 w-5 border-2 border-b-transparent border-[#E2E8F0] rounded-full mr-3"></div>
    <slot></slot>
  </button>
</template>

<style scoped>
button {
  transition: all 0.2s ease;
}

button:active:not(:disabled) {
  transform: scale(0.98);
}
</style>