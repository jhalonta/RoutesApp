import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { touristPlacesService } from '@/features/admin/services/tourist-places-service';
import { logInfo, logError } from '@/utils/logger';
import datosJSON from '@/assets/json/datos.json';

export function usePlaceManagement() {
    const router = useRouter();
    const isLoading = ref(false);
    const error = ref(null);
    const places = ref([]);
    const currentPlace = ref(null);

    const validatePlaceData = (formData) => {
        const errors = [];

        if (!formData.id || formData.id.trim() === '') {
            errors.push('El ID del lugar es requerido');
        }

        if (!formData.nombre || formData.nombre.trim() === '') {
            errors.push('El nombre del lugar es requerido');
        }

        if (!formData.vista_previa.descripcion_corta) {
            errors.push('La descripción corta es requerida');
        }

        if (!formData.vista_previa.imagen_principal) {
            errors.push('La imagen principal es requerida');
        }

        if (formData.vista_previa.categorias.length === 0) {
            errors.push('Debe seleccionar al menos una categoría');
        }

        if (!formData.informacion_completa.ubicacion.latitud || !formData.informacion_completa.ubicacion.longitud) {
            errors.push('Las coordenadas son requeridas');
        }

        return errors;
    };

    const createPlace = async (formData) => {
        isLoading.value = true;
        error.value = null;

        try {
            const validationErrors = validatePlaceData(formData);
            if (validationErrors.length > 0) {
                throw new Error(validationErrors.join(', '));
            }

            const isAvailable = await touristPlacesService.checkIdAvailability(formData.id);
            if (!isAvailable) {
                throw new Error('El ID ya existe. Por favor, use otro ID.');
            }

            logInfo('Creando nuevo lugar turístico');
            const result = await touristPlacesService.create(formData);

            logInfo('Lugar creado exitosamente');
            router.push(`/place/${result.id}`);

            return result;
        } catch (err) {
            error.value = err.message;
            logError('Error al crear lugar:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const updatePlace = async (id, formData) => {
        isLoading.value = true;
        error.value = null;

        try {
            const validationErrors = validatePlaceData(formData);
            if (validationErrors.length > 0) {
                throw new Error(validationErrors.join(', '));
            }

            logInfo(`Actualizando lugar: ${id}`);
            const result = await touristPlacesService.update(id, formData);

            logInfo('Lugar actualizado exitosamente');
            return result;
        } catch (err) {
            error.value = err.message;
            logError('Error al actualizar lugar:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const loadPlace = async (id) => {
        isLoading.value = true;
        error.value = null;

        try {
            logInfo(`Cargando lugar: ${id}`);

            // Primero intentar cargar desde Firebase
            let place = await touristPlacesService.getById(id);

            // Si no está en Firebase, buscar en JSON
            if (!place) {
                const predefinedPlace = datosJSON.destinos_turisticos.find(p => p.id === id);
                if (predefinedPlace) {
                    place = {
                        ...predefinedPlace,
                        isPredefined: true,
                        activo: true,
                        visitas: predefinedPlace.visitas || 0,
                        creado_en: new Date('2024-01-01'),
                        actualizado_en: new Date('2024-01-01')
                    };
                    logInfo(`Lugar predefinido cargado: ${id}`);
                }
            }

            if (!place) {
                throw new Error('Lugar no encontrado');
            }

            currentPlace.value = place;

            // Solo incrementar visitas si está en Firebase
            if (!place.isPredefined) {
                await touristPlacesService.incrementVisits(id);
            }

            return place;
        } catch (err) {
            error.value = err.message;
            logError('Error al cargar lugar:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const loadPlaces = async (filters = {}) => {
        isLoading.value = true;
        error.value = null;

        try {
            logInfo('Cargando lugares turísticos');

            // 1. Cargar lugares desde Firebase
            const firebasePlaces = await touristPlacesService.getAll(filters);
            logInfo(`Lugares de Firebase: ${firebasePlaces.length}`);

            // 2. Obtener IDs de lugares en Firebase
            const firebaseIds = new Set(firebasePlaces.map(p => p.id));

            // 3. Cargar lugares del JSON que NO están en Firebase
            const predefinedPlaces = datosJSON.destinos_turisticos
                .filter(place => !firebaseIds.has(place.id))
                .map(place => ({
                    ...place,
                    isPredefined: true,
                    activo: true,
                    visitas: place.visitas || 0,
                    creado_en: new Date('2024-01-01'),
                    actualizado_en: new Date('2024-01-01')
                }));

            logInfo(`Lugares predefinidos únicos: ${predefinedPlaces.length}`);

            // 4. Combinar: Firebase primero, luego predefinidos
            places.value = [...firebasePlaces, ...predefinedPlaces];

            logInfo(`Total de lugares: ${places.value.length}`);
            return places.value;
        } catch (err) {
            error.value = err.message;
            logError('Error al cargar lugares:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const searchPlaces = async (term) => {
        if (!term || term.trim().length < 2) {
            return [];
        }

        isLoading.value = true;
        error.value = null;

        try {
            logInfo(`Buscando lugares con: ${term}`);
            const termLower = term.toLowerCase();

            // 1. Buscar en Firebase
            const firebaseResults = await touristPlacesService.search(term);
            const firebaseIds = new Set(firebaseResults.map(p => p.id));

            // 2. Buscar en JSON (solo los que no están en Firebase)
            const predefinedResults = datosJSON.destinos_turisticos
                .filter(place => {
                    if (firebaseIds.has(place.id)) return false;

                    const nombre = place.nombre?.toLowerCase() || '';
                    const descripcion = place.vista_previa?.descripcion_corta?.toLowerCase() || '';
                    return nombre.includes(termLower) || descripcion.includes(termLower);
                })
                .map(place => ({
                    ...place,
                    isPredefined: true,
                    activo: true,
                    visitas: place.visitas || 0,
                    creado_en: new Date('2024-01-01'),
                    actualizado_en: new Date('2024-01-01')
                }));

            return [...firebaseResults, ...predefinedResults];
        } catch (err) {
            error.value = err.message;
            logError('Error al buscar lugares:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const deletePlace = async (id) => {
        // Verificar si es predefinido
        const predefinedPlace = datosJSON.destinos_turisticos.find(p => p.id === id);
        if (predefinedPlace) {
            throw new Error('No se pueden eliminar lugares predefinidos del sistema');
        }

        isLoading.value = true;
        error.value = null;

        try {
            logInfo(`Eliminando lugar: ${id}`);
            await touristPlacesService.delete(id);

            places.value = places.value.filter(place => place.id !== id);
            logInfo('Lugar eliminado exitosamente');

            return true;
        } catch (err) {
            error.value = err.message;
            logError('Error al eliminar lugar:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const deactivatePlace = async (id) => {
        isLoading.value = true;
        error.value = null;

        try {
            logInfo(`Desactivando lugar: ${id}`);
            await touristPlacesService.deactivate(id);

            const index = places.value.findIndex(place => place.id === id);
            if (index !== -1) {
                places.value[index].activo = false;
            }

            logInfo('Lugar desactivado exitosamente');
            return true;
        } catch (err) {
            error.value = err.message;
            logError('Error al desactivar lugar:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    const totalPlaces = computed(() => places.value.length);

    const activePlaces = computed(() =>
        places.value.filter(place => place.activo)
    );

    const predefinedPlaces = computed(() =>
        places.value.filter(place => place.isPredefined)
    );

    const customPlaces = computed(() =>
        places.value.filter(place => !place.isPredefined)
    );

    const placesByCategory = computed(() => {
        const categories = {};

        places.value.forEach(place => {
            place.vista_previa?.categorias?.forEach(category => {
                if (!categories[category]) {
                    categories[category] = [];
                }
                categories[category].push(place);
            });
        });

        return categories;
    });

    return {
        isLoading,
        error,
        places,
        currentPlace,
        totalPlaces,
        activePlaces,
        predefinedPlaces,
        customPlaces,
        placesByCategory,
        createPlace,
        updatePlace,
        loadPlace,
        loadPlaces,
        searchPlaces,
        deletePlace,
        deactivatePlace
    };
}