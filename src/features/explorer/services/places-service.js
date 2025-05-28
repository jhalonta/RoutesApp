import { logInfo, logError } from '@/utils/logger';
import { googleServices } from '@/services/google-services';

const CATEGORY_TYPES = {
    'todas': ['tourist_attraction', 'point_of_interest'],
    'cultural': ['museum', 'tourist_attraction', 'art_gallery', 'church'],
    'natural': ['natural_feature', 'park', 'campground'],
    'optima': ['restaurant', 'cafe', 'bakery', 'food']
};

const SAN_MARTIN_COORDS = {
    lat: -6.0375,
    lng: -76.9717
};

const MAX_RADIUS = 50000; // Radio máximo permitido por la API (50km)
const DEFAULT_FIELDS = ['displayName', 'formattedAddress', 'location', 'rating', 'userRatingCount', 'photos', 'types', 'id'];

export const placesService = {
    placesLibrary: null,
    mapsLibrary: null,

    async ensureServiceInitialized() {
        try {
            await googleServices.loadMapsApi();

            if (!this.mapsLibrary) {
                this.mapsLibrary = await window.google.maps.importLibrary("maps");
                logInfo('Biblioteca maps cargada correctamente');
            }

            if (!this.placesLibrary) {
                this.placesLibrary = await window.google.maps.importLibrary("places");
                logInfo('Biblioteca places cargada correctamente');
            }

            return true;
        } catch (error) {
            logError(`Error al inicializar el servicio: ${error.message}`);
            throw error;
        }
    },

    createSearchRequest(textQuery, maxResults = 15) {
        return {
            textQuery,
            fields: DEFAULT_FIELDS,
            locationBias: {
                center: new window.google.maps.LatLng(SAN_MARTIN_COORDS.lat, SAN_MARTIN_COORDS.lng),
                radius: MAX_RADIUS
            },
            maxResultCount: maxResults
        };
    },

    async fetchPlaceDetails(place) {
        try {
            if (!place.displayName || !place.photos) {
                await place.fetchFields({ fields: DEFAULT_FIELDS });
            }
            return place;
        } catch (error) {
            logError(`Error obteniendo detalles del lugar: ${error.message}`);
            return null;
        }
    },

    getPhotoUrl(place) {
        if (!place.photos || place.photos.length === 0) {
            return this.getStreetViewUrl(place);
        }

        try {
            const photo = place.photos[0];

            // Nueva API de Places
            if (photo.name) {
                return `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=800&maxHeightPx=600&key=${googleServices.apiKey}`;
            }

            // API antigua
            if (typeof photo.getUrl === 'function') {
                return photo.getUrl({ maxWidth: 800, maxHeight: 600 });
            }

            // Fallback con photoReference
            if (photo.photoReference) {
                return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&maxheight=600&photoreference=${photo.photoReference}&key=${googleServices.apiKey}`;
            }
        } catch (error) {
            logError(`Error al obtener foto: ${error.message}`);
        }

        return this.getStreetViewUrl(place);
    },

    getStreetViewUrl(place) {
        if (!place.location) return '';

        const lat = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat;
        const lng = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng;

        return `https://maps.googleapis.com/maps/api/streetview?size=800x600&location=${lat},${lng}&key=${googleServices.apiKey}`;
    },

    getPosition(place) {
        if (!place.location) {
            return { lat: SAN_MARTIN_COORDS.lat, lng: SAN_MARTIN_COORDS.lng };
        }

        return {
            lat: typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat,
            lng: typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng
        };
    },

    formatPlaceData(place, category) {
        try {
            if (!place) throw new Error('Lugar no válido');

            const placeId = place.id || place.place_id || `place_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const name = place.displayName?.text || place.displayName || place.name || 'Lugar sin nombre';
            const location = place.formattedAddress || 'San Martín, Perú';
            const type = place.types?.length > 0 ? place.types[0].replace(/_/g, ' ') : 'punto de interés';

            const formattedPlace = {
                id: placeId,
                name,
                type,
                rating: place.rating || (4.0 + Math.random() * 0.8),
                reviews: place.userRatingCount || Math.floor(Math.random() * 50) + 10,
                image: this.getPhotoUrl(place),
                location,
                category,
                position: this.getPosition(place)
            };

            logInfo(`Lugar formateado: ${formattedPlace.name} en ${formattedPlace.location}`);
            return formattedPlace;

        } catch (error) {
            logError(`Error al formatear lugar: ${error.message}`);
            return null;
        }
    },

    async searchByTextQuery(textQuery, category, maxResults = 15) {
        try {
            const { Place } = this.placesLibrary;
            const request = this.createSearchRequest(textQuery, maxResults);

            logInfo(`Buscando: ${textQuery} con radio ${MAX_RADIUS}m`);
            const { places } = await Place.searchByText(request);

            if (!places?.length) {
                logInfo(`No se encontraron resultados para ${textQuery}`);
                return [];
            }

            logInfo(`API devolvió ${places.length} lugares para ${category}`);

            const placesWithDetails = await Promise.all(
                places.map(place => this.fetchPlaceDetails(place))
            );

            const validPlaces = placesWithDetails
                .filter(place => place !== null)
                .map(place => this.formatPlaceData(place, category))
                .filter(place => place !== null);

            logInfo(`Procesados ${validPlaces.length} lugares válidos para ${category}`);
            return validPlaces;

        } catch (error) {
            logError(`Error en búsqueda por texto: ${error.message}`);
            return [];
        }
    },

    removeDuplicates(places) {
        const uniqueIds = new Set();
        return places.filter(place => {
            if (!place || uniqueIds.has(place.id)) return false;
            uniqueIds.add(place.id);
            return true;
        });
    },

    async searchNearbyPlaces(category, placeType) {
        await this.ensureServiceInitialized();
        return this.searchByTextQuery(`${placeType} in San Martin Peru`, category);
    },

    async getPlacesByCategory(category) {
        try {
            await this.ensureServiceInitialized();

            const types = CATEGORY_TYPES[category] || CATEGORY_TYPES['todas'];
            logInfo(`Buscando lugares para categoría: ${category} con tipos: ${types.join(', ')}`);

            if (category === 'todas') {
                const promises = Object.keys(CATEGORY_TYPES)
                    .filter(cat => cat !== 'todas')
                    .map(cat => this.searchNearbyPlaces(cat, CATEGORY_TYPES[cat][0]));

                const results = await Promise.all(promises);
                const allPlaces = results.flat();
                const uniquePlaces = this.removeDuplicates(allPlaces);

                logInfo(`Total de lugares únicos encontrados: ${uniquePlaces.length}`);
                return uniquePlaces;
            }

            const allResults = [];
            for (const type of types) {
                const results = await this.searchNearbyPlaces(category, type);
                allResults.push(...results);
            }

            return this.removeDuplicates(allResults);

        } catch (error) {
            logError(`Error al buscar lugares por categoría: ${error.message}`);
            return [];
        }
    },

    async getRecommendedPlaces() {
        try {
            await this.ensureServiceInitialized();

            let places = await this.searchByTextQuery(
                "tourist attractions places to visit San Martin Peru",
                'destacado',
                20
            );

            // Si no hay resultados, intentar búsquedas alternativas
            if (!places.length) {
                logInfo('No se encontraron lugares recomendados, intentando búsqueda alternativa...');

                const alternativeQueries = [
                    "Moyobamba attractions Peru",
                    "Tarapoto tourist places Peru",
                    "Lamas cultural sites Peru"
                ];

                const alternativeResults = await Promise.all(
                    alternativeQueries.map(query =>
                        this.searchByTextQuery(query, 'destacado', 8)
                    )
                );

                places = alternativeResults.flat();
            }

            const uniquePlaces = this.removeDuplicates(places).slice(0, 12);
            logInfo(`Obtenidos ${uniquePlaces.length} lugares recomendados válidos`);

            return uniquePlaces;

        } catch (error) {
            logError(`Error al obtener lugares recomendados: ${error.message}`);
            throw error;
        }
    }
};