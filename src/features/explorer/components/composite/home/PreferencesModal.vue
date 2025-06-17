<script setup>
import { ref, computed } from 'vue';
import { logInfo, logDebug, logError } from '@/utils/logger';
import preferencesData from '@/assets/json/preferences-data.json';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  sidebarWidth: {
    type: String,
    default: 'w-72'
  }
});

const emit = defineEmits(['update:modelValue', 'save-preferences']);

const isLoading = ref(false);

const preferences = ref({
  categories: [],
  duration: '',
  difficulty: '',
  travelWith: '',
  budget: '',
  activities: []
});

const { categories, durations, difficulties, travelWithOptions, budgets, activities } = preferencesData;

const isValid = computed(() => {
  return preferences.value.categories.length > 0 &&
      preferences.value.duration &&
      preferences.value.difficulty &&
      preferences.value.travelWith &&
      preferences.value.budget;
});

const modalWidth = computed(() => {
  return props.sidebarWidth === 'w-72' ? 'lg:left-72' : 'lg:left-20';
});

const toggleCategory = (categoryId) => {
  const index = preferences.value.categories.indexOf(categoryId);
  if (index > -1) {
    preferences.value.categories.splice(index, 1);
  } else {
    preferences.value.categories.push(categoryId);
  }
  logDebug(`Categorías seleccionadas: ${preferences.value.categories.join(', ')}`);
};

const toggleActivity = (activityId) => {
  const index = preferences.value.activities.indexOf(activityId);
  if (index > -1) {
    preferences.value.activities.splice(index, 1);
  } else {
    preferences.value.activities.push(activityId);
  }
};

const closeModal = () => {
  emit('update:modelValue', false);
};

const savePreferences = async () => {
  if (!isValid.value) return;

  isLoading.value = true;
  logInfo('Guardando preferencias del usuario');

  try {
    await new Promise(resolve => setTimeout(resolve, 1000));

    emit('save-preferences', {
      ...preferences.value,
      timestamp: new Date().toISOString()
    });

    logInfo('Preferencias guardadas exitosamente');
    closeModal();
  } catch (error) {
    logError('Error al guardar preferencias: ' + error.message);
  } finally {
    isLoading.value = false;
  }
};

const resetPreferences = () => {
  preferences.value = {
    categories: [],
    duration: '',
    difficulty: '',
    travelWith: '',
    budget: '',
    activities: []
  };
  logDebug('Preferencias reiniciadas');
};
</script>

<template>
  <Transition name="modal">
    <div v-if="modelValue" class="fixed inset-0 z-[100] overflow-hidden">
      <div
          :class="['fixed inset-0 bg-black/70 backdrop-blur-xl transition-opacity duration-300', modalWidth]"
          @click="closeModal"
      ></div>

      <div :class="['fixed top-0 right-0 h-full overflow-hidden transition-all duration-300', modalWidth]">
        <div class="h-full flex">
          <!-- Columna del botón de ocultar -->
          <div class="w-20 h-full relative">
            <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent"></div>
            <button
                @click="closeModal"
                class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-24 bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center hover:from-gray-800/90 hover:to-gray-700/90 hover:border-white/20 transition-all duration-300 group shadow-2xl hover:shadow-white/10"
                title="Ocultar preferencias"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white/60 group-hover:text-white transition-all duration-300 group-hover:transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <!-- Contenedor principal con bordes redondeados -->
          <div class="flex-1 h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-l-3xl shadow-2xl relative overflow-hidden modal-container">
            <!-- Efectos de fondo decorativos -->
            <div class="absolute inset-0">
              <div class="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
              <div class="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-600/20 to-transparent rounded-full blur-3xl animate-pulse" style="animation-delay: 1s"></div>
              <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10 rounded-full blur-3xl animate-spin-slow"></div>
            </div>

            <!-- Grid pattern de fondo -->
            <div class="absolute inset-0 bg-grid-pattern opacity-5"></div>

            <!-- Contenido del modal -->
            <div class="h-full flex flex-col relative z-10">
              <!-- Header fijo -->
              <div class="bg-gray-900/50 backdrop-blur-xl border-b border-white/10 px-10 py-8 rounded-tl-3xl">
                <div>
                  <h2 class="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent animate-gradient">
                    Personaliza tu experiencia
                  </h2>
                  <p class="text-lg text-gray-300 mt-3">
                    Ayúdanos a recomendarte los mejores destinos según tus preferencias
                  </p>
                </div>
              </div>

              <!-- Contenido scrolleable -->
              <div class="flex-1 overflow-y-auto px-10 py-8 space-y-10 custom-scrollbar">
                <!-- Categorías -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-purple-500 to-purple-600 rounded-full shadow-lg shadow-purple-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">¿Qué tipo de experiencias buscas?</h3>
                  </div>
                  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                    <button
                        v-for="category in categories"
                        :key="category.id"
                        @click="toggleCategory(category.id)"
                        :class="[
                        'relative p-6 rounded-2xl border-2 transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.categories.includes(category.id)
                          ? 'bg-gradient-to-br border-white/20 shadow-2xl'
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div
                          v-if="preferences.categories.includes(category.id)"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', category.gradient]"
                      ></div>
                      <div
                          class="w-12 h-12 mb-3 mx-auto transition-all duration-300 relative z-10"
                          :style="{
                          color: preferences.categories.includes(category.id) ? '#ffffff' : category.color,
                          transform: preferences.categories.includes(category.id) ? 'scale(1.1)' : 'scale(1)'
                        }"
                          v-html="category.icon"
                      ></div>
                      <div :class="[
                        'text-sm font-medium transition-all duration-300 relative z-10',
                        preferences.categories.includes(category.id) ? 'text-white' : 'text-gray-300 group-hover:text-white'
                      ]">{{ category.name }}</div>
                      <div
                          v-if="preferences.categories.includes(category.id)"
                          class="absolute top-2 right-2 w-2 h-2 bg-white rounded-full animate-pulse"
                      ></div>
                    </button>
                  </div>
                </div>

                <!-- Duración -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full shadow-lg shadow-blue-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">¿Cuánto tiempo dispones?</h3>
                  </div>
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button
                        v-for="duration in durations"
                        :key="duration.id"
                        @click="preferences.duration = duration.id"
                        :class="[
                        'relative p-6 rounded-2xl border-2 transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.duration === duration.id
                          ? 'bg-gradient-to-br border-white/20 shadow-2xl'
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div
                          v-if="preferences.duration === duration.id"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', duration.color]"
                      ></div>
                      <div class="text-3xl mb-2 relative z-10 transform transition-transform duration-300 group-hover:scale-110">{{ duration.icon }}</div>
                      <div :class="[
                        'text-base font-medium relative z-10',
                        preferences.duration === duration.id ? 'text-white' : 'text-gray-300 group-hover:text-white'
                      ]">{{ duration.name }}</div>
                    </button>
                  </div>
                </div>

                <!-- Dificultad -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-emerald-500 to-emerald-600 rounded-full shadow-lg shadow-emerald-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">¿Cuál es tu nivel de actividad física?</h3>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <button
                        v-for="diff in difficulties"
                        :key="diff.id"
                        @click="preferences.difficulty = diff.id"
                        :class="[
                        'relative p-8 rounded-2xl border-2 text-left transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.difficulty === diff.id
                          ? `bg-gradient-to-br ${diff.bgGradient} ${diff.borderColor} shadow-2xl`
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div class="relative z-10">
                        <div class="flex items-center justify-between mb-3">
                          <div :class="[
                            'text-xl font-semibold',
                            preferences.difficulty === diff.id ? 'text-white' : 'text-gray-200'
                          ]">{{ diff.name }}</div>
                          <div class="text-2xl transform transition-transform duration-300 group-hover:scale-110">{{ diff.icon }}</div>
                        </div>
                        <div class="text-sm text-gray-400">{{ diff.description }}</div>
                      </div>
                      <div
                          v-if="preferences.difficulty === diff.id"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-10 animate-pulse', diff.gradient]"
                      ></div>
                    </button>
                  </div>
                </div>

                <!-- Con quién viajas -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-pink-500 to-pink-600 rounded-full shadow-lg shadow-pink-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">¿Con quién viajas?</h3>
                  </div>
                  <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <button
                        v-for="option in travelWithOptions"
                        :key="option.id"
                        @click="preferences.travelWith = option.id"
                        :class="[
                        'relative p-6 rounded-2xl border-2 transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.travelWith === option.id
                          ? 'bg-gradient-to-br border-white/20 shadow-2xl'
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div
                          v-if="preferences.travelWith === option.id"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', option.gradient]"
                      ></div>
                      <div class="text-3xl mb-2 relative z-10 transform transition-transform duration-300 group-hover:scale-110">{{ option.icon }}</div>
                      <div :class="[
                        'text-base font-medium relative z-10',
                        preferences.travelWith === option.id ? 'text-white' : 'text-gray-300 group-hover:text-white'
                      ]">{{ option.name }}</div>
                    </button>
                  </div>
                </div>

                <!-- Presupuesto -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-amber-500 to-amber-600 rounded-full shadow-lg shadow-amber-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">¿Cuál es tu presupuesto por persona?</h3>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <button
                        v-for="budget in budgets"
                        :key="budget.id"
                        @click="preferences.budget = budget.id"
                        :class="[
                        'relative p-8 rounded-2xl border-2 text-left transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.budget === budget.id
                          ? 'bg-gradient-to-br border-white/20 shadow-2xl'
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div
                          v-if="preferences.budget === budget.id"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', budget.gradient]"
                      ></div>
                      <div class="flex items-start justify-between relative z-10">
                        <div>
                          <div :class="[
                            'text-xl font-semibold mb-2',
                            preferences.budget === budget.id ? 'text-white' : 'text-gray-200'
                          ]">{{ budget.name }}</div>
                          <div :class="[
                            'text-base font-medium',
                            preferences.budget === budget.id ? 'text-white/80' : 'text-gray-500'
                          ]">{{ budget.range }}</div>
                        </div>
                        <div class="text-3xl transform transition-transform duration-300 group-hover:scale-110">{{ budget.icon }}</div>
                      </div>
                    </button>
                  </div>
                </div>

                <!-- Actividades -->
                <div class="space-y-4">
                  <div class="flex items-center gap-3 mb-6">
                    <div class="w-1 h-8 bg-gradient-to-b from-teal-500 to-teal-600 rounded-full shadow-lg shadow-teal-500/50"></div>
                    <h3 class="text-2xl font-semibold text-white">
                      Actividades de interés
                      <span class="text-base font-normal text-gray-500 ml-2">(opcional)</span>
                    </h3>
                  </div>
                  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <button
                        v-for="activity in activities"
                        :key="activity.id"
                        @click="toggleActivity(activity.id)"
                        :class="[
                        'relative p-5 rounded-2xl border-2 transition-all duration-300 group overflow-hidden transform hover:scale-105',
                        preferences.activities.includes(activity.id)
                          ? 'bg-gradient-to-br border-white/20 shadow-2xl'
                          : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/80'
                      ]"
                    >
                      <div
                          v-if="preferences.activities.includes(activity.id)"
                          :class="['absolute inset-0 bg-gradient-to-br opacity-20 animate-pulse', activity.gradient]"
                      ></div>
                      <div class="text-2xl mb-2 relative z-10 transform transition-transform duration-300 group-hover:scale-110">{{ activity.icon }}</div>
                      <div :class="[
                        'text-sm font-medium relative z-10',
                        preferences.activities.includes(activity.id) ? 'text-white' : 'text-gray-300 group-hover:text-white'
                      ]">{{ activity.name }}</div>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Footer fijo -->
              <div class="bg-gray-900/50 backdrop-blur-xl border-t border-white/10 px-10 py-6 rounded-bl-3xl">
                <div class="flex items-center justify-between">
                  <button
                      @click="resetPreferences"
                      class="px-6 py-3 text-gray-400 hover:text-white transition-all duration-300 font-medium hover:bg-white/10 rounded-xl"
                  >
                    Limpiar selección
                  </button>
                  <div class="flex items-center gap-4">
                    <button
                        @click="savePreferences"
                        :disabled="!isValid || isLoading"
                        :class="[
                        'px-8 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-3 text-base transform',
                        isValid && !isLoading
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-2xl hover:shadow-purple-500/30 hover:scale-105'
                          : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      ]"
                    >
                      <svg v-if="isLoading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>{{ isLoading ? 'Guardando...' : 'Guardar preferencias' }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-container {
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from .modal-container {
  transform: translateX(100%);
}

.modal-leave-active .modal-container {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-leave-to .modal-container {
  transform: translateX(100%);
}

.modal-container {
  box-shadow:
      -20px 0 40px -10px rgba(0, 0, 0, 0.5),
      -10px 0 20px -5px rgba(0, 0, 0, 0.3),
      inset 1px 0 0 rgba(255, 255, 255, 0.05);
}

.bg-grid-pattern {
  background-image:
      linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

@keyframes spin-slow {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spin-slow 20s linear infinite;
}

@keyframes gradient {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.animate-gradient {
  background-size: 200% 200%;
  animation: gradient 4s ease infinite;
}

.icon-stroke {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: draw 2s ease forwards;
}

.icon-pulse {
  animation: pulse-icon 2s ease infinite;
}

.icon-clock {
  transform-origin: center;
  animation: rotate-clock 3s ease infinite;
}

.icon-arrow {
  animation: arrow-move 2s ease infinite;
}

.icon-accent {
  animation: fade-accent 2s ease infinite;
}

.icon-head {
  animation: nod 3s ease infinite;
}

.icon-body {
  animation: sway 3s ease infinite;
}

.icon-child {
  animation: bounce-child 2s ease infinite;
}

.icon-trail {
  stroke-dasharray: 100;
  animation: trail-draw 3s ease infinite;
}

.icon-peak {
  animation: peak-grow 3s ease infinite;
}

.icon-hiker {
  animation: hike-move 3s ease infinite;
}

.icon-legs {
  animation: walk 1s ease infinite;
}

button:hover .icon-stroke {
  animation: draw 1s ease forwards;
}

@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes pulse-icon {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

@keyframes rotate-clock {
  0%, 100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(180deg);
  }
}

@keyframes arrow-move {
  0%, 100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(2px, -2px);
  }
}

@keyframes fade-accent {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

@keyframes nod {
  0%, 100% {
    transform: translateY(0);
  }
  25% {
    transform: translateY(-2px);
  }
  75% {
    transform: translateY(2px);
  }
}

@keyframes sway {
  0%, 100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-1px);
  }
  75% {
    transform: translateX(1px);
  }
}

@keyframes bounce-child {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

@keyframes trail-draw {
  0% {
    stroke-dashoffset: 100;
  }
  50% {
    stroke-dashoffset: 0;
  }
  100% {
    stroke-dashoffset: -100;
  }
}

@keyframes peak-grow {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes hike-move {
  0%, 100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(3px);
  }
}

@keyframes walk {
  0%, 100% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(0.95);
  }
}

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #4B5563 #1F2937;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #1F2937;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, #6B7280, #4B5563);
  border-radius: 4px;
  transition: background 0.2s;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, #9CA3AF, #6B7280);
}

@supports (scrollbar-width: thin) {
  .custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: #4B5563 #1F2937;
  }
}
</style>