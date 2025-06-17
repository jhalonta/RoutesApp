<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  },
  activeCategory: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['setCategory']);

const setActiveCategory = (categoryId) => {
  emit('setCategory', categoryId);
};
</script>

<template>
  <div class="flex flex-wrap gap-2 pb-2 mt-6">
    <button
        v-for="category in categories"
        :key="category.id"
        @click="setActiveCategory(category.id)"
        :class="[
        'px-4 py-2 text-sm rounded-full transition-all',
        activeCategory === category.id
          ? 'bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] text-white'
          : 'bg-[#1C1F26] text-[#A8BBCF] hover:bg-[#2A2D37]'
      ]"
    >
      {{ category.name }}
    </button>
  </div>
</template>

<style scoped>

</style>