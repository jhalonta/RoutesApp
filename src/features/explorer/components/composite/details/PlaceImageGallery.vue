<script setup>
defineProps({
  images: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['imageClick']);

const handleImageClick = (index) => {
  emit('imageClick', index);
};
</script>

<template>
  <div class="mb-8">
    <div class="bg-[#1C1F26] rounded-2xl p-1 border border-[#3A3E4D]/20">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-1">
        <div
            v-for="(img, index) in images.slice(0, 4)"
            :key="index"
            @click="handleImageClick(index)"
            class="relative aspect-video rounded-xl overflow-hidden cursor-pointer group"
        >
          <img :src="img.url" :alt="img.descripcion" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all"></div>
          <div v-if="index === 3 && images.length > 4"
               class="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span class="text-white font-semibold text-lg">+{{ images.length - 4 }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>