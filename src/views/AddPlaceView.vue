<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePlaceManagement } from '@/features/admin/hooks/use-place-management';
import { logInfo, logError } from '@/utils/logger';

const router = useRouter();
const route = useRoute();
const { createPlace, updatePlace, loadPlace, isLoading, error } = usePlaceManagement();

const currentStep = ref(1);
const totalSteps = 4;
const isEditMode = ref(false);
const editId = ref(null);

const formData = ref({
  id: '',
  nombre: '',
  vista_previa: {
    descripcion_corta: '',
    imagen_principal: '',
    calificacion: 0,
    total_reseñas: 0,
    tiempo_estimado: '',
    categorias: [],
    highlight: ''
  },
  informacion_completa: {
    descripcion_detallada: '',
    ubicacion: {
      latitud: '',
      longitud: '',
      direccion: '',
      como_llegar: '',
      google_maps_link: ''
    },
    galeria_imagenes: [],
    video_recomendado: '',
    que_hacer: [],
    horarios_lugar: {
      dias: '',
      horario_general: '',
      mejor_momento: '',
      temporada_recomendada: ''
    },
    costos_referenciales: {
      entrada: '',
      servicios_adicionales: '',
      nota: ''
    },
    servicios_disponibles: [],
    recomendaciones: [],
    accesibilidad: {
      apto_sillas_ruedas: '',
      dificultad_fisica: '',
      apto_para: []
    },
    mejor_epoca: {
      recomendada: '',
      evitar: ''
    }
  },
  comentarios: []
});

const newImageItem = ref({ url: '', descripcion: '' });
const newListItem = ref('');

const categoriesOptions = [
  'naturaleza', 'aventura', 'cultural', 'historia', 'familiar',
  'relax', 'gastronomía', 'artesanía', 'trekking', 'ecoturismo', 'vivencial'
];

const serviciosOptions = [
  'Estacionamiento', 'Baños públicos', 'Venta de artesanías',
  'Restaurantes locales', 'Miradores públicos', 'Vestidores y duchas',
  'Guías locales', 'Alquiler de equipos', 'Senderos señalizados',
  'Área de picnic', 'Primeros auxilios'
];

const aptoParaOptions = [
  'familias', 'parejas', 'grupos de amigos', 'aventureros',
  'adultos mayores', 'niños', 'naturalistas', 'fotógrafos',
  'turismo vivencial', 'ecoturismo', 'grupos escolares'
];

const progressPercentage = computed(() => {
  return (currentStep.value / totalSteps) * 100;
});

onMounted(async () => {
  if (route.params.id) {
    isEditMode.value = true;
    editId.value = route.params.id;

    try {
      const place = await loadPlace(editId.value);
      if (place) {
        formData.value = { ...place };
      }
    } catch (err) {
      logError('Error al cargar lugar para edición:', err);
    }
  }
});

const nextStep = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++;
    logInfo(`Avanzando al paso ${currentStep.value}`);
  }
};

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
    logInfo(`Retrocediendo al paso ${currentStep.value}`);
  }
};

const addImageToGallery = () => {
  if (newImageItem.value.url && newImageItem.value.descripcion) {
    formData.value.informacion_completa.galeria_imagenes.push({ ...newImageItem.value });
    newImageItem.value = { url: '', descripcion: '' };
    logInfo('Imagen agregada a la galería');
  }
};

const removeImageFromGallery = (index) => {
  formData.value.informacion_completa.galeria_imagenes.splice(index, 1);
  logInfo('Imagen eliminada de la galería');
};

const addToList = (listName) => {
  if (newListItem.value.trim()) {
    formData.value.informacion_completa[listName].push(newListItem.value.trim());
    newListItem.value = '';
    logInfo(`Item agregado a ${listName}`);
  }
};

const removeFromList = (listName, index) => {
  formData.value.informacion_completa[listName].splice(index, 1);
  logInfo(`Item eliminado de ${listName}`);
};

const toggleCategory = (category) => {
  const index = formData.value.vista_previa.categorias.indexOf(category);
  if (index > -1) {
    formData.value.vista_previa.categorias.splice(index, 1);
  } else {
    formData.value.vista_previa.categorias.push(category);
  }
};

const toggleService = (service) => {
  const index = formData.value.informacion_completa.servicios_disponibles.indexOf(service);
  if (index > -1) {
    formData.value.informacion_completa.servicios_disponibles.splice(index, 1);
  } else {
    formData.value.informacion_completa.servicios_disponibles.push(service);
  }
};

const toggleAptoPara = (option) => {
  const index = formData.value.informacion_completa.accesibilidad.apto_para.indexOf(option);
  if (index > -1) {
    formData.value.informacion_completa.accesibilidad.apto_para.splice(index, 1);
  } else {
    formData.value.informacion_completa.accesibilidad.apto_para.push(option);
  }
};

const savePlace = async () => {
  try {
    if (isEditMode.value) {
      await updatePlace(editId.value, formData.value);
    } else {
      await createPlace(formData.value);
    }
    router.push('/admin/places');
  } catch (err) {
    logError('Error al guardar lugar:', err);
  }
};

const cancel = () => {
  router.push('/admin/places');
};
</script>

<template>
  <div class="min-h-screen bg-[#0D1119]">
    <!-- Background Effects -->
    <div class="fixed inset-0 bg-[#0D1119]"></div>
    <div class="fixed -top-1/2 left-0 w-full h-full rounded-full opacity-20 bg-gradient-to-b from-[#4B2B6E] to-transparent blur-[120px]"></div>
    <div class="fixed top-0 -right-1/4 w-2/3 h-full rounded-full opacity-10 bg-gradient-to-l from-[#1C5690] to-transparent blur-[100px]"></div>

    <!-- Main Content -->
    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <!-- Header Section -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-3xl lg:text-4xl font-bold text-[#E2E8F0] tracking-tight">
            Agregar Lugar Turístico
          </h1>
          <button
              @click="cancel"
              class="text-[#A8BBCF] hover:text-[#E2E8F0] transition-colors p-2 hover:bg-white/5 rounded-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Progress Section -->
        <div class="max-w-4xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[#A8BBCF] text-sm font-medium">Paso {{ currentStep }} de {{ totalSteps }}</span>
            <span class="text-[#A8BBCF] text-sm font-medium">{{ Math.round(progressPercentage) }}%</span>
          </div>
          <div class="w-full bg-[#1A202F] rounded-full h-2.5 overflow-hidden">
            <div
                class="bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] h-full rounded-full transition-all duration-500 ease-out"
                :style="`width: ${progressPercentage}%`"
            ></div>
          </div>
        </div>
      </div>

      <!-- Form Container -->
      <div class="bg-gradient-to-br from-[#1A202F]/90 to-[#141822]/90 backdrop-blur-sm border border-[#3A3E4D]/30 rounded-xl shadow-2xl">
        <div class="p-6 lg:p-10">

          <!-- Step 1: Información Básica -->
          <div v-if="currentStep === 1" class="space-y-8">
            <div class="mb-8">
              <h2 class="text-2xl font-semibold text-[#E2E8F0] mb-2">Información Básica</h2>
              <p class="text-[#A8BBCF] text-sm">Complete los datos principales del lugar turístico</p>
            </div>

            <div class="grid lg:grid-cols-2 gap-6">
              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">ID del Lugar</label>
                <input
                    v-model="formData.id"
                    type="text"
                    placeholder="LUGAR-XXX"
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                />
              </div>

              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Nombre del Lugar</label>
                <input
                    v-model="formData.nombre"
                    type="text"
                    placeholder="Ej: Laguna Azul"
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                />
              </div>

              <div class="lg:col-span-2">
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Descripción Corta</label>
                <textarea
                    v-model="formData.vista_previa.descripcion_corta"
                    rows="3"
                    placeholder="Breve descripción para la vista previa..."
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all resize-none"
                ></textarea>
              </div>

              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Imagen Principal (URL)</label>
                <input
                    v-model="formData.vista_previa.imagen_principal"
                    type="url"
                    placeholder="https://..."
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                />
              </div>

              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Highlight</label>
                <input
                    v-model="formData.vista_previa.highlight"
                    type="text"
                    placeholder="¡Frase atractiva del lugar!"
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                />
              </div>

              <div class="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Calificación</label>
                  <input
                      v-model.number="formData.vista_previa.calificacion"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      placeholder="4.5"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Total Reseñas</label>
                  <input
                      v-model.number="formData.vista_previa.total_reseñas"
                      type="number"
                      placeholder="1250"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
                <div class="lg:col-span-2">
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Tiempo Estimado</label>
                  <input
                      v-model="formData.vista_previa.tiempo_estimado"
                      type="text"
                      placeholder="Ej: 4-5 horas"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label class="block text-[#A8BBCF] text-sm font-medium mb-3">Categorías</label>
              <div class="grid grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                    v-for="category in categoriesOptions"
                    :key="category"
                    @click="toggleCategory(category)"
                    :class="[
                    'px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize',
                    formData.vista_previa.categorias.includes(category)
                      ? 'bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white shadow-lg transform scale-105'
                      : 'bg-[#0D1119]/60 border border-[#3A3E4D]/30 text-[#A8BBCF] hover:border-[#7F63A0]/50 hover:text-[#E2E8F0]'
                  ]"
                >
                  {{ category }}
                </button>
              </div>
            </div>
          </div>

          <!-- Step 2: Ubicación y Detalles -->
          <div v-if="currentStep === 2" class="space-y-8">
            <div class="mb-8">
              <h2 class="text-2xl font-semibold text-[#E2E8F0] mb-2">Ubicación y Detalles</h2>
              <p class="text-[#A8BBCF] text-sm">Información detallada y ubicación del lugar</p>
            </div>

            <div>
              <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Descripción Detallada</label>
              <textarea
                  v-model="formData.informacion_completa.descripcion_detallada"
                  rows="5"
                  placeholder="Descripción completa del lugar..."
                  class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all resize-none"
              ></textarea>
            </div>

            <div class="grid lg:grid-cols-2 gap-6">
              <div>
                <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Coordenadas</h3>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Latitud</label>
                    <input
                        v-model="formData.informacion_completa.ubicacion.latitud"
                        type="text"
                        placeholder="-6.421724"
                        class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Longitud</label>
                    <input
                        v-model="formData.informacion_completa.ubicacion.longitud"
                        type="text"
                        placeholder="-76.515727"
                        class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Dirección</h3>
                <input
                    v-model="formData.informacion_completa.ubicacion.direccion"
                    type="text"
                    placeholder="Lamas, San Martín"
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                />
              </div>
            </div>

            <div class="grid lg:grid-cols-2 gap-6">
              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Cómo Llegar</label>
                <textarea
                    v-model="formData.informacion_completa.ubicacion.como_llegar"
                    rows="4"
                    placeholder="Instrucciones para llegar al lugar..."
                    class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all resize-none"
                ></textarea>
              </div>

              <div class="space-y-4">
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Link de Google Maps</label>
                  <input
                      v-model="formData.informacion_completa.ubicacion.google_maps_link"
                      type="url"
                      placeholder="https://maps.app.goo.gl/..."
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>

                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Video Recomendado (YouTube)</label>
                  <input
                      v-model="formData.informacion_completa.video_recomendado"
                      type="url"
                      placeholder="https://youtu.be/..."
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
              </div>
            </div>

            <!-- Galería de Imágenes -->
            <div>
              <label class="block text-[#A8BBCF] text-sm font-medium mb-3">Galería de Imágenes</label>
              <div class="bg-[#0D1119]/40 rounded-lg p-4 space-y-3">
                <div class="grid lg:grid-cols-2 gap-3">
                  <input
                      v-model="newImageItem.url"
                      type="url"
                      placeholder="URL de la imagen"
                      class="px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                  <div class="flex gap-3">
                    <input
                        v-model="newImageItem.descripcion"
                        type="text"
                        placeholder="Descripción"
                        class="flex-1 px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                    />
                    <button
                        @click="addImageToGallery"
                        class="px-4 py-3 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div class="grid lg:grid-cols-2 gap-3 mt-4">
                  <div v-for="(image, index) in formData.informacion_completa.galeria_imagenes" :key="index"
                       class="flex items-center gap-3 p-3 bg-[#1A202F]/60 rounded-lg group hover:bg-[#1A202F]/80 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span class="flex-1 text-[#E2E8F0] text-sm truncate">{{ image.descripcion }}</span>
                    <button
                        @click="removeImageFromGallery(index)"
                        class="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Actividades y Horarios -->
          <div v-if="currentStep === 3" class="space-y-8">
            <div class="mb-8">
              <h2 class="text-2xl font-semibold text-[#E2E8F0] mb-2">Actividades y Horarios</h2>
              <p class="text-[#A8BBCF] text-sm">Información sobre qué hacer y cuándo visitar</p>
            </div>

            <div class="grid lg:grid-cols-2 gap-8">
              <!-- Qué Hacer -->
              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-3">¿Qué hacer?</label>
                <div class="bg-[#0D1119]/40 rounded-lg p-4 space-y-3">
                  <div class="flex gap-3">
                    <input
                        v-model="newListItem"
                        type="text"
                        placeholder="Agregar actividad..."
                        @keyup.enter="addToList('que_hacer')"
                        class="flex-1 px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                    />
                    <button
                        @click="addToList('que_hacer')"
                        class="px-4 py-3 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white rounded-lg hover:opacity-90 transition-opacity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>

                  <div class="space-y-2 max-h-64 overflow-y-auto">
                    <div v-for="(item, index) in formData.informacion_completa.que_hacer" :key="index"
                         class="flex items-center gap-2 p-3 bg-[#1A202F]/60 rounded-lg group hover:bg-[#1A202F]/80 transition-all">
                      <span class="flex-1 text-[#E2E8F0] text-sm">{{ item }}</span>
                      <button
                          @click="removeFromList('que_hacer', index)"
                          class="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Horarios -->
              <div class="space-y-6">
                <div>
                  <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Horarios del Lugar</h3>
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Días</label>
                      <input
                          v-model="formData.informacion_completa.horarios_lugar.dias"
                          type="text"
                          placeholder="Lunes a Domingo"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Horario General</label>
                      <input
                          v-model="formData.informacion_completa.horarios_lugar.horario_general"
                          type="text"
                          placeholder="08:00 - 17:00"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Mejor Momento</label>
                      <input
                          v-model="formData.informacion_completa.horarios_lugar.mejor_momento"
                          type="text"
                          placeholder="09:00 - 11:00"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Temporada Recomendada</label>
                      <input
                          v-model="formData.informacion_completa.horarios_lugar.temporada_recomendada"
                          type="text"
                          placeholder="Junio - Agosto"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Mejor Época para Visitar</h3>
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Época Recomendada</label>
                      <input
                          v-model="formData.informacion_completa.mejor_epoca.recomendada"
                          type="text"
                          placeholder="Mayo - Octubre"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                    <div>
                      <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Época a Evitar</label>
                      <input
                          v-model="formData.informacion_completa.mejor_epoca.evitar"
                          type="text"
                          placeholder="Enero - Marzo"
                          class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Costos -->
            <div>
              <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Costos Referenciales</h3>
              <div class="grid lg:grid-cols-3 gap-4">
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Costo de Entrada</label>
                  <input
                      v-model="formData.informacion_completa.costos_referenciales.entrada"
                      type="text"
                      placeholder="Adultos: S/. 10, Niños: S/. 5"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Servicios Adicionales</label>
                  <input
                      v-model="formData.informacion_completa.costos_referenciales.servicios_adicionales"
                      type="text"
                      placeholder="Alquiler de equipos, tours guiados, etc."
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Nota sobre Costos</label>
                  <input
                      v-model="formData.informacion_completa.costos_referenciales.nota"
                      type="text"
                      placeholder="Los precios pueden variar según temporada"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Step 4: Servicios y Recomendaciones -->
          <div v-if="currentStep === 4" class="space-y-8">
            <div class="mb-8">
              <h2 class="text-2xl font-semibold text-[#E2E8F0] mb-2">Servicios y Recomendaciones</h2>
              <p class="text-[#A8BBCF] text-sm">Servicios disponibles y recomendaciones para visitantes</p>
            </div>

            <div class="grid lg:grid-cols-2 gap-8">
              <!-- Servicios Disponibles -->
              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-4">Servicios Disponibles</label>
                <div class="bg-[#0D1119]/40 rounded-lg p-4 grid grid-cols-1 gap-3 max-h-80 overflow-y-auto">
                  <label
                      v-for="service in serviciosOptions"
                      :key="service"
                      class="flex items-center space-x-3 cursor-pointer p-2 rounded-lg hover:bg-[#1A202F]/40 transition-all"
                  >
                    <input
                        type="checkbox"
                        :checked="formData.informacion_completa.servicios_disponibles.includes(service)"
                        @change="toggleService(service)"
                        class="w-4 h-4 text-[#7F63A0] bg-[#0D1119] border-[#3A3E4D] rounded focus:ring-[#7F63A0] focus:ring-offset-0"
                    />
                    <span class="text-[#E2E8F0] text-sm">{{ service }}</span>
                  </label>
                </div>
              </div>

              <!-- Recomendaciones -->
              <div>
                <label class="block text-[#A8BBCF] text-sm font-medium mb-4">Recomendaciones</label>
                <div class="bg-[#0D1119]/40 rounded-lg p-4 space-y-3">
                  <div class="flex gap-3">
                    <input
                        v-model="newListItem"
                        type="text"
                        placeholder="Agregar recomendación..."
                        @keyup.enter="addToList('recomendaciones')"
                        class="flex-1 px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                    />
                    <button
                        @click="addToList('recomendaciones')"
                        class="px-4 py-3 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white rounded-lg hover:opacity-90 transition-opacity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>

                  <div class="space-y-2 max-h-56 overflow-y-auto">
                    <div v-for="(item, index) in formData.informacion_completa.recomendaciones" :key="index"
                         class="flex items-center gap-2 p-3 bg-[#1A202F]/60 rounded-lg group hover:bg-[#1A202F]/80 transition-all">
                      <span class="flex-1 text-[#E2E8F0] text-sm">{{ item }}</span>
                      <button
                          @click="removeFromList('recomendaciones', index)"
                          class="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Accesibilidad -->
            <div>
              <h3 class="text-lg font-medium text-[#E2E8F0] mb-4">Información de Accesibilidad</h3>
              <div class="grid lg:grid-cols-3 gap-6">
                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Apto para Sillas de Ruedas</label>
                  <select
                      v-model="formData.informacion_completa.accesibilidad.apto_sillas_ruedas"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  >
                    <option value="" class="bg-[#0D1119]">Seleccionar...</option>
                    <option value="Sí" class="bg-[#0D1119]">Sí</option>
                    <option value="No" class="bg-[#0D1119]">No</option>
                    <option value="Parcialmente" class="bg-[#0D1119]">Parcialmente</option>
                    <option value="Limitado" class="bg-[#0D1119]">Limitado</option>
                  </select>
                </div>

                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Dificultad Física</label>
                  <select
                      v-model="formData.informacion_completa.accesibilidad.dificultad_fisica"
                      class="w-full px-4 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] focus:outline-none focus:border-[#7F63A0]/50 focus:bg-[#0D1119]/80 transition-all"
                  >
                    <option value="" class="bg-[#0D1119]">Seleccionar...</option>
                    <option value="Baja" class="bg-[#0D1119]">Baja</option>
                    <option value="Baja-Moderada" class="bg-[#0D1119]">Baja-Moderada</option>
                    <option value="Moderada" class="bg-[#0D1119]">Moderada</option>
                    <option value="Moderada-Alta" class="bg-[#0D1119]">Moderada-Alta</option>
                    <option value="Alta" class="bg-[#0D1119]">Alta</option>
                  </select>
                </div>

                <div>
                  <label class="block text-[#A8BBCF] text-sm font-medium mb-2">Apto Para</label>
                  <div class="bg-[#0D1119]/40 rounded-lg p-3 max-h-32 overflow-y-auto">
                    <div class="grid grid-cols-1 gap-2">
                      <label
                          v-for="option in aptoParaOptions"
                          :key="option"
                          class="flex items-center space-x-2 cursor-pointer text-xs"
                      >
                        <input
                            type="checkbox"
                            :checked="formData.informacion_completa.accesibilidad.apto_para.includes(option)"
                            @change="toggleAptoPara(option)"
                            class="w-3 h-3 text-[#7F63A0] bg-[#0D1119] border-[#3A3E4D] rounded focus:ring-[#7F63A0] focus:ring-offset-0"
                        />
                        <span class="text-[#E2E8F0] capitalize">{{ option }}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Navigation Buttons -->
          <div class="flex justify-between items-center mt-10 pt-6 border-t border-[#3A3E4D]/30">
            <button
                v-if="currentStep > 1"
                @click="previousStep"
                class="flex items-center gap-2 px-6 py-3 bg-[#0D1119]/60 border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] hover:border-[#7F63A0]/50 hover:bg-[#0D1119]/80 transition-all group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
              Anterior
            </button>

            <button
                v-if="currentStep < totalSteps"
                @click="nextStep"
                class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white rounded-lg hover:opacity-90 transition-all ml-auto group shadow-lg"
            >
              Siguiente
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button
                v-if="currentStep === totalSteps"
                @click="savePlace"
                :disabled="isLoading"
                class="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#7F63A0] to-[#2A8AD4] text-white rounded-lg hover:opacity-90 transition-all ml-auto shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!isLoading">Guardar Lugar</span>
              <div v-if="isLoading" class="animate-spin h-5 w-5 border-2 border-b-transparent border-white rounded-full"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom scrollbar styles */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(13, 17, 25, 0.4);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(127, 99, 160, 0.5);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(127, 99, 160, 0.7);
}
</style>