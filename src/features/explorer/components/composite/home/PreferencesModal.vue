<script setup>
import { computed, watch } from 'vue';
import { usePreferencesModal } from '@/features/explorer/hooks/use-preferences-modal';
import CloseButton from '@/features/explorer/components/ui/CloseButton.vue';
import SelectableCard from '@/features/explorer/components/ui/SelectableCard.vue';
import SectionTitle from '@/features/explorer/components/ui/SectionTitle.vue';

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

const {
  isLoading,
  isSaving,
  preferences,
  isValid,
  categories,
  durations,
  difficulties,
  travelWithOptions,
  budgets,
  activities,
  toggleCategory,
  toggleActivity,
  savePreferences,
  resetPreferences,
  initializePreferences
} = usePreferencesModal();

// Inicializar preferencias cuando se abra el modal
watch(() => props.modelValue, async (newValue) => {
  if (newValue) {
    await initializePreferences();
  }
});

const modalWidth = computed(() => {
  return props.sidebarWidth === 'w-72' ? 'lg:left-72' : 'lg:left-20';
});

const closeModal = () => {
  emit('update:modelValue', false);
};

const handleSavePreferences = async () => {
  try {
    const savedPreferences = await savePreferences();
    if (savedPreferences) {
      emit('save-preferences', savedPreferences);
      closeModal();
    }
  } catch (error) {
    // El error ya fue logueado en el store
    console.error('Error guardando preferencias:', error);
  }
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
            <CloseButton @click="closeModal" />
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

            <!-- Contenido del modal con loading state -->
            <div v-if="isLoading" class="h-full flex items-center justify-center relative z-10">
              <div class="text-center">
                <svg class="animate-spin h-12 w-12 mx-auto mb-4 text-purple-500" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p class="text-gray-400">Cargando tus preferencias...</p>
              </div>
            </div>

            <!-- Contenido del modal -->
            <div v-else class="h-full flex flex-col relative z-10">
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
                  <SectionTitle
                      title="¿Qué tipo de experiencias buscas?"
                      color="purple"
                  />
                  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                    <SelectableCard
                        v-for="category in categories"
                        :key="category.id"
                        :is-selected="preferences.categories.includes(category.id)"
                        :label="category.name"
                        :icon="category.icon"
                        :icon-color="category.color"
                        :gradient="category.gradient"
                        @click="toggleCategory(category.id)"
                    />
                  </div>
                </div>

                <!-- Duración -->
                <div class="space-y-4">
                  <SectionTitle
                      title="¿Cuánto tiempo dispones?"
                      color="blue"
                  />
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <SelectableCard
                        v-for="duration in durations"
                        :key="duration.id"
                        :is-selected="preferences.duration === duration.id"
                        :label="duration.name"
                        :emoji="duration.icon"
                        :overlay-gradient="duration.color"
                        @click="preferences.duration = duration.id"
                    />
                  </div>
                </div>

                <!-- Dificultad -->
                <div class="space-y-4">
                  <SectionTitle
                      title="¿Cuál es tu nivel de actividad física?"
                      color="emerald"
                  />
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
                  <SectionTitle
                      title="¿Con quién viajas?"
                      color="pink"
                  />
                  <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <SelectableCard
                        v-for="option in travelWithOptions"
                        :key="option.id"
                        :is-selected="preferences.travelWith === option.id"
                        :label="option.name"
                        :emoji="option.icon"
                        :overlay-gradient="option.gradient"
                        @click="preferences.travelWith = option.id"
                    />
                  </div>
                </div>

                <!-- Presupuesto -->
                <div class="space-y-4">
                  <SectionTitle
                      title="¿Cuál es tu presupuesto por persona?"
                      color="amber"
                  />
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
                  <SectionTitle
                      title="Actividades de interés"
                      subtitle="(opcional)"
                      color="teal"
                  />
                  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <SelectableCard
                        v-for="activity in activities"
                        :key="activity.id"
                        :is-selected="preferences.activities.includes(activity.id)"
                        :label="activity.name"
                        :emoji="activity.icon"
                        :overlay-gradient="activity.gradient"
                        @click="toggleActivity(activity.id)"
                    />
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
                        @click="handleSavePreferences"
                        :disabled="!isValid || isSaving"
                        :class="[
                        'px-8 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-3 text-base transform',
                        isValid && !isSaving
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-2xl hover:shadow-purple-500/30 hover:scale-105'
                          : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      ]"
                    >
                      <svg v-if="isSaving" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>{{ isSaving ? 'Guardando...' : 'Guardar preferencias' }}</span>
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