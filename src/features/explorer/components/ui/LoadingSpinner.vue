<script setup>
defineProps({
  size: {
    type: String,
    default: 'md'
  },
  color: {
    type: String,
    default: '[#7F63A0]'
  }
});
</script>

<template>
  <div class="flex items-center justify-center">
    <div
        :class="{
        'h-12 w-12 border-4': size === 'lg',
        'h-8 w-8 border-3': size === 'md',
        'h-5 w-5 border-2': size === 'sm'
      }"
        class="animate-spin rounded-full border-b-transparent"
        :style="`border-color: currentColor transparent transparent transparent;`"
    ></div>
  </div>
</template>

<style scoped>

</style>