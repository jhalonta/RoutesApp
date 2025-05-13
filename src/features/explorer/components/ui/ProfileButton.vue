<script setup>
import { useRouter } from 'vue-router';

defineProps({
  user: {
    type: Object,
    default: () => ({
      displayName: 'Usuario'
    })
  }
});

const router = useRouter();

const goToProfile = () => {
  router.push('/profile');
};
</script>

<template>
  <div class="flex items-center space-x-4">
    <button @click="goToProfile" class="flex items-center space-x-2 px-4 py-2 bg-[#141822] hover:bg-[#1A1F2E] rounded-lg border border-[#3A3E4D]/50 transition-all">
      <div class="w-8 h-8 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center">
        <span class="text-sm font-bold text-white">{{ user?.displayName?.charAt(0) || 'U' }}</span>
      </div>
      <span class="hidden md:inline-block text-sm">Mi Perfil</span>
    </button>
  </div>
</template>

<style scoped>

</style>