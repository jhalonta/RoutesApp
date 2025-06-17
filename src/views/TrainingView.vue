<script setup>
import { ref, computed, onMounted } from 'vue';
import LightfmService from '@/features/explorer/services/lightfm-service';
import { downloadModelFile } from '@/features/explorer/utils/model-file-handler';
import { logInfo, logError, logDebug } from '@/utils/logger';
import datosData from '@/assets/json/datos.json';
import preferencesData from '@/assets/json/preferences-data.json';
import trainingDatasetPath from '@/assets/datasets/lightfm_training_data.csv?url';
import { convertPreferencesToNumeric } from '@/features/explorer/utils/data-converter';
import lightfmModelData from '@/assets/json/lightfm-model.json';

const isTraining = ref(false);
const isTesting = ref(false);
const trainingSatus = ref('idle');
const progress = ref(0);
const logs = ref([]);
const error = ref(null);
const showContent = ref(false);
const testPreferences = ref(null);
const testPreferencesOriginal = ref(null);
const testResults = ref([]);
const showTestResults = ref(false);
const currentModel = ref(null);
const currentModelFile = ref('');
const isLoadingModel = ref(false);

const isDevelopment = import.meta.env.DEV;
const modelLoaded = computed(() => currentModel.value !== null);

setTimeout(() => {
  showContent.value = true;
}, 100);

onMounted(async () => {
  await loadModelFromAssets();
});

const addLog = (message, type = 'info') => {
  const timestamp = new Date().toLocaleTimeString();
  logs.value.unshift({ timestamp, message, type });

  if (logs.value.length > 50) {
    logs.value = logs.value.slice(0, 50);
  }

  if (type === 'info') logInfo(message);
  else if (type === 'error') logError(message);
  else if (type === 'debug') logDebug(message);
};

const loadModelFromAssets = async () => {
  isLoadingModel.value = true;
  error.value = null;

  try {
    addLog('Cargando modelo pre-entrenado...');

    if (!lightfmModelData) {
      throw new Error('No se encontró el modelo');
    }

    currentModel.value = lightfmModelData;
    currentModelFile.value = 'lightfm-model.json (assets)';

    addLog('Modelo cargado exitosamente');
    addLog(`Versión: ${lightfmModelData.version}`);
    addLog(`Fecha: ${new Date(lightfmModelData.timestamp).toLocaleString()}`);
    addLog(`Config: ${lightfmModelData.config.epochs} épocas`);

    trainingSatus.value = 'success';

  } catch (err) {
    error.value = 'No se encontró modelo pre-entrenado en assets/json/lightfm-model.json';
    addLog('Error: Modelo no disponible', 'error');
  } finally {
    isLoadingModel.value = false;
  }
};

const startTraining = async () => {
  if (!isDevelopment) {
    error.value = 'El entrenamiento solo está disponible en modo desarrollo';
    return;
  }

  isTraining.value = true;
  trainingSatus.value = 'loading';
  error.value = null;
  logs.value = [];
  progress.value = 0;

  try {
    addLog('Iniciando entrenamiento del modelo LightFM...');
    addLog('MODO DESARROLLO - Recuerda actualizar el modelo en assets');

    addLog('Cargando datos de destinos turísticos...');
    progress.value = 10;

    const destinations = datosData.destinos_turisticos;

    addLog(`${destinations.length} destinos cargados correctamente`);
    progress.value = 30;

    addLog('Inicializando servicio LightFM...');
    const lightfmService = new LightfmService({
      numFactors: 32,
      epochs: 30,
      learningRate: 0.05,
      l2Reg: 0.0001,
      loss: 'warp',
      maxSampled: 25
    });

    progress.value = 40;

    addLog('Iniciando proceso de entrenamiento...');
    addLog('Esto puede tomar varios minutos...');

    const modelData = await lightfmService.train(
        destinations,
        trainingDatasetPath
    );

    progress.value = 90;

    const filename = downloadModelFile(modelData, 'lightfm-model.json');

    currentModel.value = modelData;
    currentModelFile.value = filename;
    progress.value = 100;
    trainingSatus.value = 'success';

    addLog('===================================');
    addLog('ENTRENAMIENTO COMPLETADO');
    addLog(`Archivo descargado: ${filename}`);
    addLog('PASOS SIGUIENTES:');
    addLog('1. Mueve el archivo a src/assets/json/');
    addLog('2. Reemplaza el lightfm-model.json existente');
    addLog('3. Reinicia el servidor de desarrollo');
    addLog('===================================');

  } catch (err) {
    error.value = err.message;
    trainingSatus.value = 'error';
    addLog(`Error: ${err.message}`, 'error');
  } finally {
    isTraining.value = false;
  }
};

const generateRandomPreferences = () => {
  const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
  const getRandomItems = (array, count) => {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const randomCategories = getRandomItems(preferencesData.categories, Math.floor(Math.random() * 3) + 1);
  const randomActivities = getRandomItems(preferencesData.activities, Math.floor(Math.random() * 3) + 1);
  const randomDuration = getRandomItem(preferencesData.durations);
  const randomDifficulty = getRandomItem(preferencesData.difficulties);
  const randomTravelWith = getRandomItem(preferencesData.travelWithOptions);
  const randomBudget = getRandomItem(preferencesData.budgets);

  testPreferencesOriginal.value = {
    categories: randomCategories.map(c => c.name),
    duration: randomDuration.name,
    difficulty: randomDifficulty.name,
    activities: randomActivities.map(a => a.name),
    travelWith: randomTravelWith.name,
    budget: randomBudget.name
  };

  const preferences = {
    categories: randomCategories.map(c => c.id),
    duration: randomDuration.id,
    difficulty: randomDifficulty.id,
    activities: randomActivities.map(a => a.id),
    travelWith: randomTravelWith.id,
    budget: randomBudget.id
  };

  return convertPreferencesToNumeric(preferences);
};

const runTest = async () => {
  if (!modelLoaded.value) {
    error.value = 'El modelo no está cargado';
    return;
  }

  isTesting.value = true;
  error.value = null;
  testResults.value = [];
  showTestResults.value = false;

  try {
    const randomPrefs = generateRandomPreferences();
    testPreferences.value = randomPrefs;

    addLog('Generando preferencias de prueba aleatorias...');
    addLog(`Categorías: [${randomPrefs.categories.join(', ')}]`);
    addLog(`Duración: ${randomPrefs.duration}`);
    addLog(`Dificultad: ${randomPrefs.difficulty}`);
    addLog(`Actividades: [${randomPrefs.activities.join(', ')}]`);
    addLog(`Viaja con: ${randomPrefs.travelWith}`);
    addLog(`Presupuesto: ${randomPrefs.budget}`);

    const lightfmService = new LightfmService();
    const destinations = datosData.destinos_turisticos;

    const imported = await lightfmService.importModel(currentModel.value);
    if (!imported) {
      throw new Error('Error importando modelo');
    }

    lightfmService.destinations = destinations;

    addLog('Ejecutando predicciones...');
    const recommendations = await lightfmService.recommend(randomPrefs, 5);

    const resultsWithDetails = recommendations.map(rec => {
      const destination = destinations.find(d => d.id === rec.id);
      return {
        ...rec,
        destination
      };
    });

    testResults.value = resultsWithDetails;
    showTestResults.value = true;
    addLog(`Se generaron ${resultsWithDetails.length} recomendaciones`);

  } catch (err) {
    error.value = err.message;
    addLog(`Error en prueba: ${err.message}`, 'error');
  } finally {
    isTesting.value = false;
  }
};

const reloadModel = async () => {
  currentModel.value = null;
  testResults.value = [];
  showTestResults.value = false;
  await loadModelFromAssets();
};
</script>

<template>
  <div class="relative min-h-screen bg-[#0D1119] overflow-hidden">
    <!-- Efectos de fondo -->
    <div class="absolute -top-1/2 left-0 w-full h-full rounded-full opacity-20 bg-gradient-to-b from-[#4B2B6E] to-transparent blur-[120px]"></div>
    <div class="absolute top-0 -right-1/4 w-2/3 h-full rounded-full opacity-10 bg-gradient-to-l from-[#1C5690] to-transparent blur-[100px]"></div>
    <div class="absolute -bottom-1/4 -left-1/4 w-2/3 h-2/3 rounded-full opacity-10 bg-gradient-to-tr from-[#5E3B71] to-transparent blur-[120px]"></div>

    <div class="absolute inset-0 bg-gradient-radial from-transparent to-[#0B0F18] opacity-60"></div>

    <div class="relative z-10 h-screen flex flex-col">
      <!-- Header compacto -->
      <div class="px-6 py-4 border-b border-[#3A3E4D]/20">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-[#E2E8F0]">
              {{ isDevelopment ? 'Entrenamiento del' : 'Prueba del' }} <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4]">Modelo LightFM</span>
            </h1>
            <p class="text-[#A8BBCF] text-sm">Sistema de recomendación con factorización matricial</p>
          </div>

          <!-- Indicador de modo -->
          <div :class="isDevelopment ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-green-500/10 border-green-500/20'" class="border px-3 py-2 rounded-lg flex items-center gap-2">
            <svg v-if="isDevelopment" class="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <svg v-else class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span :class="isDevelopment ? 'text-yellow-500' : 'text-green-500'" class="text-sm font-medium">
              {{ isDevelopment ? 'Modo Desarrollo' : 'Modo Producción' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Contenido principal -->
      <div class="flex-1 overflow-hidden p-6">
        <div class="max-w-7xl mx-auto h-full grid grid-cols-12 gap-6">
          <!-- Panel de Control y Terminal -->
          <div class="col-span-8 flex flex-col gap-4">
            <!-- Panel de Control -->
            <div class="bg-gradient-to-br from-[#1A202F] to-[#141822] rounded-xl border border-[#3A3E4D]/30 p-5 backdrop-blur-sm">
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-[#E2E8F0] text-lg font-semibold flex items-center gap-2">
                  <svg class="w-5 h-5 text-[#7F63A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                  Panel de Control
                </h2>

                <div class="flex items-center gap-2">
                  <div :class="modelLoaded ? 'bg-green-500' : 'bg-red-500'" class="w-2 h-2 rounded-full"></div>
                  <span :class="modelLoaded ? 'text-green-400' : 'text-red-400'" class="text-sm">
                    {{ modelLoaded ? 'Modelo disponible' : 'Sin modelo' }}
                  </span>
                </div>
              </div>

              <!-- Información del modelo actual -->
              <div v-if="currentModelFile && modelLoaded" class="mb-3 p-2 bg-[#0D1119]/50 rounded-lg">
                <span class="text-[#6A7280] text-xs">Modelo actual: </span>
                <span class="text-[#7F63A0] text-xs font-medium">{{ currentModelFile }}</span>
              </div>

              <!-- Botones de acción -->
              <div class="grid grid-cols-3 gap-3 mb-4">
                <button
                    v-if="isDevelopment"
                    @click="startTraining"
                    :disabled="isTraining"
                    class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-[#7F63A0] to-[#5E3B71] text-white text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#7F63A0]/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="!isTraining" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div v-else class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  {{ isTraining ? 'Entrenando...' : 'Entrenar' }}
                </button>

                <button
                    @click="runTest"
                    :disabled="isTesting || !modelLoaded"
                    :class="isDevelopment ? '' : 'col-span-2'"
                    class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-[#2A8AD4] to-[#1C5690] text-white text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#2A8AD4]/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="!isTesting" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <div v-else class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  {{ isTesting ? 'Probando...' : 'Test Aleatorio' }}
                </button>

                <button
                    @click="reloadModel"
                    :disabled="isLoadingModel"
                    class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-[#1A202F] to-[#141822] border border-[#3A3E4D]/50 text-[#E2E8F0] text-sm font-medium transition-all duration-300 hover:border-[#7F63A0]/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="!isLoadingModel" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <div v-else class="animate-spin h-4 w-4 border-2 border-[#7F63A0] border-t-transparent rounded-full"></div>
                  {{ isLoadingModel ? 'Cargando...' : 'Recargar Modelo' }}
                </button>
              </div>

              <!-- Barra de progreso -->
              <div v-if="progress > 0" class="mb-3">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-[#A8BBCF]">Progreso</span>
                  <span class="text-[#7F63A0] font-semibold">{{ progress }}%</span>
                </div>
                <div class="relative h-2 bg-[#0D1119]/50 rounded-full overflow-hidden">
                  <div
                      class="absolute inset-y-0 left-0 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] rounded-full transition-all duration-500 ease-out"
                      :style="{ width: `${progress}%` }"
                  >
                    <div class="absolute inset-0 bg-white/20 animate-shimmer"></div>
                  </div>
                </div>
              </div>

              <!-- Estados -->
              <div v-if="trainingSatus === 'success' && modelLoaded" class="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="text-green-400 text-sm font-medium">Modelo cargado correctamente</span>
                </div>
              </div>

              <div v-if="error" class="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <div class="flex items-start gap-2">
                  <svg class="w-4 h-4 text-red-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p class="text-red-400 text-sm">{{ error }}</p>
                </div>
              </div>
            </div>

            <!-- Terminal de logs -->
            <div class="flex-1 bg-gradient-to-br from-[#1A202F] to-[#141822] rounded-xl border border-[#3A3E4D]/30 p-5 backdrop-blur-sm flex flex-col min-h-0">
              <h3 class="text-[#E2E8F0] text-lg font-semibold mb-3 flex items-center gap-2">
                <svg class="w-5 h-5 text-[#7F63A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Terminal
              </h3>
              <div class="flex-1 bg-[#0D1119] rounded-lg p-4 overflow-y-auto border border-[#3A3E4D]/20">
                <div class="space-y-1 font-mono text-xs">
                  <div
                      v-for="(log, index) in logs"
                      :key="index"
                      class="flex gap-3 items-start"
                  >
                    <span class="text-[#6A7280] text-xs">{{ log.timestamp }}</span>
                    <span
                        :class="{
                        'text-[#10B981]': log.type === 'info',
                        'text-[#EF4444]': log.type === 'error',
                        'text-[#F59E0B]': log.type === 'debug'
                      }"
                    >
                      {{ log.message }}
                    </span>
                  </div>
                  <div v-if="logs.length === 0" class="text-[#6A7280] text-center py-8">
                    Terminal lista para mostrar logs...
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Panel de Resultados -->
          <div class="col-span-4 flex flex-col">
            <div v-if="showTestResults && testResults.length > 0" class="flex-1 bg-gradient-to-br from-[#1A202F] to-[#141822] rounded-xl border border-[#3A3E4D]/30 p-5 backdrop-blur-sm flex flex-col">
              <h2 class="text-[#E2E8F0] text-lg font-semibold mb-4 flex items-center gap-2">
                <svg class="w-5 h-5 text-[#2A8AD4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Resultados de Prueba
              </h2>

              <!-- Preferencias generadas -->
              <div v-if="testPreferencesOriginal" class="mb-4 p-3 bg-[#0D1119]/50 rounded-lg">
                <h3 class="text-[#A8BBCF] text-sm font-semibold mb-2">Preferencias:</h3>
                <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <div>
                    <span class="text-[#6A7280]">Categorías:</span>
                    <div class="text-[#E2E8F0]">
                      {{ testPreferencesOriginal.categories.join(', ') }}
                    </div>
                  </div>
                  <div>
                    <span class="text-[#6A7280]">Duración:</span>
                    <div class="text-[#E2E8F0]">{{ testPreferencesOriginal.duration }}</div>
                  </div>
                  <div>
                    <span class="text-[#6A7280]">Dificultad:</span>
                    <div class="text-[#E2E8F0]">{{ testPreferencesOriginal.difficulty }}</div>
                  </div>
                  <div>
                    <span class="text-[#6A7280]">Presupuesto:</span>
                    <div class="text-[#E2E8F0]">{{ testPreferencesOriginal.budget }}</div>
                  </div>
                  <div class="col-span-2">
                    <span class="text-[#6A7280]">Actividades:</span>
                    <div class="text-[#E2E8F0]">
                      {{ testPreferencesOriginal.activities.join(', ') }}
                    </div>
                  </div>
                  <div class="col-span-2">
                    <span class="text-[#6A7280]">Viaja con:</span>
                    <span class="text-[#E2E8F0] ml-1">{{ testPreferencesOriginal.travelWith }}</span>
                  </div>
                </div>
              </div>

              <!-- Recomendaciones -->
              <div class="flex-1 overflow-y-auto">
                <h3 class="text-[#A8BBCF] text-sm font-semibold mb-2">Top recomendaciones:</h3>
                <div class="space-y-2">
                  <div
                      v-for="(result, index) in testResults"
                      :key="`test-${testCounter}-${result.id}-${index}`"
                      class="p-3 bg-[#0D1119]/30 rounded-lg border border-[#3A3E4D]/20 hover:border-[#3A3E4D]/40 transition-colors"
                  >
                    <div class="flex items-start gap-3">
                      <div class="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden">
                        <img
                            :src="result.destination.vista_previa.imagen_principal"
                            :alt="result.destination.nombre"
                            class="w-full h-full object-cover"
                        >
                      </div>
                      <div class="flex-1 min-w-0">
                        <h4 class="text-[#E2E8F0] text-sm font-medium truncate">{{ result.destination.nombre }}</h4>
                        <div class="flex items-center gap-2 mt-1 text-xs">
                          <span class="text-[#7F63A0]">Score: {{ result.score }}</span>
                          <span class="text-[#2A8AD4]">{{ result.confidence }}%</span>
                          <span
                              :class="{
                              'bg-red-500/20 text-red-400': result.priority === 'alta',
                              'bg-yellow-500/20 text-yellow-400': result.priority === 'media',
                              'bg-blue-500/20 text-blue-400': result.priority === 'baja'
                            }"
                              class="text-xs px-2 py-0.5 rounded ml-auto"
                          >
                            {{ result.priority }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Placeholder cuando no hay resultados -->
            <div v-else class="flex-1 bg-gradient-to-br from-[#1A202F] to-[#141822] rounded-xl border border-[#3A3E4D]/30 p-6 backdrop-blur-sm flex items-center justify-center">
              <div class="text-center">
                <svg class="w-16 h-16 mx-auto text-[#3A3E4D] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <p class="text-[#A8BBCF] text-sm">Ejecuta una prueba para ver resultados</p>
                <p class="text-[#6A7280] text-xs mt-1">Se generarán preferencias aleatorias</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

.animate-shimmer {
  animation: shimmer 2s infinite;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
}

.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: rgba(13, 17, 25, 0.5);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #3A3E4D;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #4A4E5D;
}
</style>
