<script setup>
const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  images: {
    type: Array,
    required: true
  },
  activeIndex: {
    type: Number,
    required: true
  }
});

const emit = defineEmits(['close', 'update:activeIndex']);

const nextImage = () => {
  const total = props.images.length;
  emit('update:activeIndex', (props.activeIndex + 1) % total);
};

const prevImage = () => {
  const total = props.images.length;
  emit('update:activeIndex', (props.activeIndex - 1 + total) % total);
};
</script>

<template>
  <Teleport to="body">
    <div v-if="show"
         class="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
      <button
          @click="emit('close')"
          class="absolute top-4 right-4 p-3 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all z-10"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>

      <div class="relative max-w-7xl w-full mx-4">
        <img
            :src="images[activeIndex]?.url"
            :alt="images[activeIndex]?.descripcion"
            class="w-full h-auto rounded-xl max-h-[85vh] object-contain"
        />

        <button
            @click="prevImage"
            class="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>

        <button
            @click="nextImage"
            class="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>

        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
          <p class="text-sm text-white">
            {{ activeIndex + 1 }} / {{ images.length }}
          </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>

</style>