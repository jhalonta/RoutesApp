<script setup>
import { defineProps, defineEmits } from 'vue';

defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Buscar...'
  }
});

const emit = defineEmits(['update:modelValue', 'search']);

const updateValue = (event) => {
  emit('update:modelValue', event.target.value);
};

const handleKeyup = (event) => {
  if (event.key === 'Enter') {
    emit('search');
  }
};
</script>

<template>
  <div class="relative w-full">
    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <input
        :value="modelValue"
        @input="updateValue"
        @keyup="handleKeyup"
        type="text"
        class="w-full py-2 pl-10 pr-4 bg-[#141822] border border-[#3A3E4D]/50 rounded-lg focus:ring-[#7F63A0] focus:border-[#7F63A0] text-[#E2E8F0] placeholder-[#6A7280] transition-all"
        :placeholder="placeholder"
    />
    <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
      <button class="text-[#7F63A0] hover:text-[#C7B8E0]">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>

</style>