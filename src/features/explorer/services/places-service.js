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

    async searchPlaces(query) {
        try {
            const normalizedQuery = query.toLowerCase().trim();

            const lugares = datosJSON.destinos_turisticos.filter(destino => {
                const matchesName = destino.nombre.toLowerCase().includes(normalizedQuery);
                const matchesDescription = destino.vista_previa.descripcion_corta?.toLowerCase().includes(normalizedQuery);
                const matchesLocation = destino.informacion_completa.ubicacion.direccion?.toLowerCase().includes(normalizedQuery);
                const matchesType = destino.vista_previa.categorias.some(cat =>
                    cat.toLowerCase().includes(normalizedQuery)
                );

                return matchesName || matchesDescription || matchesLocation || matchesType;
            });

            const lugaresFormateados = lugares.map(destino => ({
                id: destino.id,
                name: destino.nombre,
                type: destino.vista_previa.categorias[0] || 'lugar turístico',
                rating: destino.vista_previa.calificacion,
                reviews: destino.vista_previa.total_reseñas,
                image: destino.vista_previa.imagen_principal,
                location: destino.informacion_completa.ubicacion.direccion,
                position: {
                    lat: destino.informacion_completa.ubicacion.latitud,
                    lng: destino.informacion_completa.ubicacion.longitud
                },
                highlight: destino.vista_previa.highlight,
                tiempo_estimado: destino.vista_previa.tiempo_estimado,
                descripcion_corta: destino.vista_previa.descripcion_corta
            }));

            logInfo(`Búsqueda completada: ${lugaresFormateados.length} resultados para "${query}"`);
            return lugaresFormateados;

        } catch (error) {
            logError(`Error buscando lugares: ${error.message}`);
            throw error;
        }
    }
};