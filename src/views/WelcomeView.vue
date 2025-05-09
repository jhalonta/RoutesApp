<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';

const router = useRouter();
const showElements = ref(false);
const showButton = ref(false);
const buttonHovered = ref(false);

const goToLogin = () => {
  document.getElementById('button-container').classList.add('clicked');

  setTimeout(() => {
    router.push('/login');
  }, 800);
};

onMounted(() => {
  setTimeout(() => {
    showElements.value = true;

    setTimeout(() => {
      showButton.value = true;
    }, 1000);
  }, 300);
});
</script>

<template>
  <div class="relative flex items-center justify-center min-h-screen bg-white overflow-hidden">
    <!-- Fondo futurista con grid -->
    <div class="absolute inset-0 bg-grid opacity-20"></div>

    <!-- Efectos de luz -->
    <div class="absolute top-0 w-full h-20 bg-gradient-to-b from-blue-200 to-transparent"></div>
    <div class="absolute bottom-0 w-full h-20 bg-gradient-to-t from-blue-200 to-transparent"></div>

    <!-- Círculos decorativos -->
    <div class="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-100 rounded-full blur-2xl"></div>
    <div class="absolute bottom-1/3 right-1/4 w-96 h-96 bg-indigo-100 rounded-full blur-3xl"></div>

    <!-- Líneas futuristas animadas -->
    <div class="absolute inset-0">
      <div class="line-horizontal"></div>
      <div class="line-vertical"></div>
      <div class="line-diagonal"></div>
    </div>

    <div class="relative w-full max-w-4xl px-6 py-12 text-center z-10">
      <!-- Título centrado en la página con efecto de aparición -->
      <h1
          class="text-5xl md:text-7xl font-bold text-gray-800 mb-4 transition-all duration-1000 ease-out transform"
          :class="showElements ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'"
      >
        <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-700">Welcome to</span>
      </h1>
      <h1
          class="text-5xl md:text-7xl font-bold text-gray-900 mb-20 tracking-wider transition-all duration-1000 delay-300 ease-out transform"
          :class="showElements ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'"
      >
        JHON'S <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-blue-700">Routes</span>
      </h1>

      <!-- Botón con flecha a la derecha -->
      <div
          id="button-container"
          class="flex justify-end mt-36 transition-all duration-700 ease-out transform"
          :class="showButton ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'"
      >
        <button
            @click="goToLogin"
            @mouseenter="buttonHovered = true"
            @mouseleave="buttonHovered = false"
            class="relative p-5 rounded-full bg-white hover:bg-gray-50 border border-blue-300 shadow-lg shadow-blue-200/50 transition-all duration-300 group"
        >
          <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-8 w-8 text-blue-600 transition-all duration-300 transform"
              :class="buttonHovered ? 'translate-x-1' : ''"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>

          <!-- Efecto de pulso -->
          <span class="absolute inset-0 rounded-full bg-blue-400 opacity-0 group-hover:opacity-10 transition-all duration-500"></span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-grid {
  background-image:
      linear-gradient(to right, rgba(59, 130, 246, 0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
  background-size: 30px 30px;
}

.line-horizontal {
  position: absolute;
  height: 1px;
  width: 100%;
  background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent);
  top: 30%;
  animation: moveHorizontal 8s linear infinite;
}

.line-vertical {
  position: absolute;
  width: 1px;
  height: 100%;
  background: linear-gradient(0deg, transparent, rgba(59, 130, 246, 0.3), transparent);
  left: 60%;
  animation: moveVertical 12s linear infinite;
}

.line-diagonal {
  position: absolute;
  height: 1px;
  width: 200%;
  background: linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.3), transparent);
  top: 50%;
  transform: rotate(30deg);
  animation: moveDiagonal 15s linear infinite;
}

@keyframes moveHorizontal {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes moveVertical {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

@keyframes moveDiagonal {
  0% { transform: translateX(-100%) rotate(30deg); }
  100% { transform: translateX(50%) rotate(30deg); }
}

button.clicked {
  transform: scale(1.5);
  opacity: 0;
  transition: all 0.8s ease-out;
}
</style>
