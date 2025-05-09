<script setup>
import { onMounted } from 'vue';
import { homeComposable } from '@/composables/home-composable.js';

const {
  isLoading,
  processingProgress,
  showCharts,
  procesarDatos,
  handleFileSelect,
  selectedFile
} = homeComposable();

onMounted(() => {
  // La lógica se ha trasladado al composable
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200">
      <div class="container mx-auto px-4 py-3 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div class="flex items-center gap-4">
          <button class="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
          <button class="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="container mx-auto px-4 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">

        <!-- Left Column - Data Management -->
        <div class="space-y-8">
          <!-- Data Upload Section -->
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-semibold text-gray-800">Gestión de Datos</h2>
            </div>

            <div class="flex flex-col items-center space-y-6 w-full">
              <!-- Selector de archivos -->
              <div class="flex flex-col items-center w-full">
                <div
                    class="w-full max-w-md p-6 flex flex-col items-center justify-center bg-gray-100 rounded-lg mb-4 cursor-pointer hover:bg-gray-200 transition-colors relative border-2 border-dashed border-gray-300"
                    @click="$refs.fileInput.click()"
                >
                  <input
                      ref="fileInput"
                      type="file"
                      @change="handleFileSelect"
                      class="hidden"
                      accept=".csv"
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div class="text-lg font-medium text-gray-700">
                    {{ selectedFile ? selectedFile.name : 'Seleccionar archivo CSV' }}
                  </div>
                  <div class="text-sm text-gray-500 mt-2" v-if="!selectedFile">
                    Haz clic para seleccionar un archivo
                  </div>
                  <div class="text-sm text-gray-600 mt-2" v-else>
                    {{ Math.round(selectedFile.size / 1024) }} KB
                  </div>
                </div>

                <button
                    @click="procesarDatos"
                    class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 w-full max-w-md"
                    :disabled="isLoading || !selectedFile"
                    :class="{'opacity-50 cursor-not-allowed': isLoading || !selectedFile}"
                >
                  <span v-if="isLoading" class="flex items-center justify-center">
                    <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Procesando...
                  </span>
                  <span v-else>Procesar datos</span>
                </button>
              </div>

              <!-- Barra de progreso centrada con el mismo ancho -->
              <div class="w-full flex justify-center" v-if="isLoading || processingProgress > 0">
                <div class="w-full max-w-md">
                  <div class="w-full bg-gray-200 rounded-full h-4">
                    <div
                        class="bg-blue-500 h-4 rounded-full transition-all duration-300 ease-out"
                        :style="`width: ${processingProgress}%`"
                    ></div>
                  </div>
                  <div class="text-sm text-gray-500 mt-1 text-right">{{ processingProgress }}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column - Data Visualization -->
        <div class="space-y-8">
          <!-- Efficiency Results -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-6">Resultados de Eficiencia</h2>
            <div
                class="h-56 transition-opacity duration-700"
                :class="showCharts ? 'opacity-100' : 'opacity-0'"
            >
              <svg class="w-full h-full" viewBox="0 0 300 150">
                <!-- Ejes -->
                <line x1="30" y1="120" x2="280" y2="120" stroke="#CBD5E0" stroke-width="1" />
                <line x1="30" y1="20" x2="30" y2="120" stroke="#CBD5E0" stroke-width="1" />

                <!-- Gráfica de línea -->
                <path d="M30,100 L60,90 L90,95 L120,70 L150,80 L180,40 L210,65 L240,30 L270,45"
                      fill="none" stroke="#4F46E5" stroke-width="2" />

                <!-- Línea de tendencia -->
                <path d="M30,100 L270,40"
                      fill="none" stroke="#CBD5E0" stroke-width="1" stroke-dasharray="4" />

                <!-- Puntos de datos -->
                <circle cx="30" cy="100" r="3" fill="#4F46E5" />
                <circle cx="60" cy="90" r="3" fill="#4F46E5" />
                <circle cx="90" cy="95" r="3" fill="#4F46E5" />
                <circle cx="120" cy="70" r="3" fill="#4F46E5" />
                <circle cx="150" cy="80" r="3" fill="#4F46E5" />
                <circle cx="180" cy="40" r="3" fill="#4F46E5" />
                <circle cx="210" cy="65" r="3" fill="#4F46E5" />
                <circle cx="240" cy="30" r="3" fill="#4F46E5" />
                <circle cx="270" cy="45" r="3" fill="#4F46E5" />
              </svg>
            </div>
          </div>

          <!-- Analysis Results -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-6">Resultados de Análisis de datos</h2>
            <div
                class="h-56 transition-opacity duration-700"
                :class="showCharts ? 'opacity-100' : 'opacity-0'"
            >
              <svg class="w-full h-full" viewBox="0 0 300 150">
                <!-- Ejes -->
                <line x1="30" y1="120" x2="280" y2="120" stroke="#CBD5E0" stroke-width="1" />
                <line x1="30" y1="20" x2="30" y2="120" stroke="#CBD5E0" stroke-width="1" />

                <!-- Barras del gráfico -->
                <!-- Grupo 1 -->
                <rect x="60" y="90" width="15" height="30" fill="#E2E8F0" />
                <rect x="80" y="70" width="15" height="50" fill="#94A3B8" />

                <!-- Grupo 2 -->
                <rect x="130" y="60" width="15" height="60" fill="#E2E8F0" />
                <rect x="150" y="45" width="15" height="75" fill="#94A3B8" />

                <!-- Grupo 3 -->
                <rect x="200" y="70" width="15" height="50" fill="#E2E8F0" />
                <rect x="220" y="55" width="15" height="65" fill="#94A3B8" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.bg-gradient {
  background: linear-gradient(135deg, #f6f8fb 0%, #f1f5f9 100%);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateY(10px); }
  to { transform: translateY(0); }
}

.chart-container {
  animation: fadeIn 0.5s ease-out forwards, slideIn 0.5s ease-out forwards;
}
</style>
