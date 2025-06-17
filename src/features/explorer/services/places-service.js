import datosJSON from '@/assets/json/datos.json';
import { logInfo, logError } from '@/utils/logger';

export const placesService = {
    async getRecommendedPlaces() {
        try {
            logInfo('Obteniendo lugares recomendados del JSON');

            const lugares = datosJSON.destinos_turisticos.map(destino => ({
                id: destino.id,
                name: destino.nombre,
                type: destino.vista_previa.categorias[0] || 'lugar turístico',
                rating: destino.vista_previa.calificacion,
                reviews: destino.vista_previa.total_reseñas,
                image: destino.vista_previa.imagen_principal,
                location: destino.informacion_completa.ubicacion.direccion,
                category: 'destacado',
                position: {
                    lat: destino.informacion_completa.ubicacion.latitud,
                    lng: destino.informacion_completa.ubicacion.longitud
                },
                highlight: destino.vista_previa.highlight,
                tiempo_estimado: destino.vista_previa.tiempo_estimado,
                descripcion_corta: destino.vista_previa.descripcion_corta
            }));

            logInfo(`Cargados ${lugares.length} lugares del JSON`);
            return lugares;

        } catch (error) {
            logError(`Error al cargar lugares recomendados: ${error.message}`);
            return [];
        }
    },

    async getPlacesByCategory(category) {
        try {
            logInfo(`Buscando lugares por categoría: ${category}`);

            let lugares = datosJSON.destinos_turisticos;

            if (category !== 'todas') {
                lugares = lugares.filter(destino =>
                    destino.vista_previa.categorias.includes(category)
                );
            }

            const lugaresFormateados = lugares.map(destino => ({
                id: destino.id,
                name: destino.nombre,
                type: destino.vista_previa.categorias[0] || 'lugar turístico',
                rating: destino.vista_previa.calificacion,
                reviews: destino.vista_previa.total_reseñas,
                image: destino.vista_previa.imagen_principal,
                location: destino.informacion_completa.ubicacion.direccion,
                category: category,
                position: {
                    lat: destino.informacion_completa.ubicacion.latitud,
                    lng: destino.informacion_completa.ubicacion.longitud
                },
                highlight: destino.vista_previa.highlight,
                tiempo_estimado: destino.vista_previa.tiempo_estimado,
                descripcion_corta: destino.vista_previa.descripcion_corta
            }));

            logInfo(`Encontrados ${lugaresFormateados.length} lugares para categoría ${category}`);
            return lugaresFormateados;

        } catch (error) {
            logError(`Error al buscar lugares por categoría: ${error.message}`);
            return [];
        }
    },

    async getPlaceById(placeId) {
        try {
            logInfo(`Buscando lugar con ID: ${placeId}`);

            const destino = datosJSON.destinos_turisticos.find(d => d.id === placeId);

            if (!destino) {
                logError(`No se encontró lugar con ID: ${placeId}`);
                return null;
            }

            return {
                id: destino.id,
                name: destino.nombre,
                vista_previa: destino.vista_previa,
                informacion_completa: destino.informacion_completa,
                comentarios: destino.comentarios || []
            };

        } catch (error) {
            logError(`Error al obtener lugar por ID: ${error.message}`);
            return null;
        }
    },

    getAllCategories() {
        try {
            const categoriasSet = new Set();

            datosJSON.destinos_turisticos.forEach(destino => {
                destino.vista_previa.categorias.forEach(cat => {
                    categoriasSet.add(cat);
                });
            });

            return Array.from(categoriasSet);

        } catch (error) {
            logError(`Error al obtener categorías: ${error.message}`);
            return ['cultural', 'naturaleza', 'aventura', 'relax', 'familiar'];
        }
    }
};