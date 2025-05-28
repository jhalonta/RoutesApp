import { logInfo, logError } from '@/utils/logger';
import { useGoogleStore } from '@/stores/google-store';

export const mapService = {
    map: null,

    async ensureApiLoaded() {
        const googleStore = useGoogleStore();

        if (!googleStore.mapsLoaded) {
            await googleStore.initGoogleMaps();
        }
    },

    async initializeMap(elementId, options = {}) {
        try {
            await this.ensureApiLoaded();

            const mapElement = document.getElementById(elementId);
            if (!mapElement) {
                throw new Error(`No se encontró el elemento con id: ${elementId}`);
            }

            const defaultOptions = {
                center: { lat: -6.0375, lng: -76.9717 },
                zoom: 12,
                mapTypeId: google.maps.MapTypeId.ROADMAP
            };

            const mapOptions = { ...defaultOptions, ...options };

            logInfo('Inicializando mapa');
            this.map = new google.maps.Map(mapElement, mapOptions);
            return this.map;
        } catch (error) {
            logError('Error al inicializar el mapa: ' + error.message);
            throw error;
        }
    },

    async getUserLocation() {
        await this.ensureApiLoaded();

        return new Promise((resolve, reject) => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const userLocation = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        resolve(userLocation);
                    },
                    (error) => {
                        logError(`Error al obtener ubicación: ${error.message}`);
                        reject(error);
                    },
                    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                );
            } else {
                reject(new Error('Geolocalización no soportada por este navegador'));
            }
        });
    },

    async getRoute(origin, destination, transportType = 'DRIVING') {
        try {
            await this.ensureApiLoaded();

            if (!this.map) {
                throw new Error('El mapa no ha sido inicializado');
            }

            return new Promise((resolve, reject) => {
                const directionsService = new google.maps.DirectionsService();
                const directionsRenderer = new google.maps.DirectionsRenderer({
                    map: this.map
                });

                const request = {
                    origin,
                    destination,
                    travelMode: google.maps.TravelMode[transportType]
                };

                directionsService.route(request, (result, status) => {
                    if (status === google.maps.DirectionsStatus.OK) {
                        directionsRenderer.setDirections(result);

                        const route = result.routes[0];
                        const leg = route.legs[0];

                        resolve({
                            distance: leg.distance.text,
                            duration: leg.duration.text,
                            points: route.overview_path
                        });
                    } else {
                        logError(`Error al calcular la ruta: ${status}`);
                        reject(new Error(`Error al calcular la ruta: ${status}`));
                    }
                });
            });
        } catch (error) {
            logError('Error al obtener ruta: ' + error.message);
            throw error;
        }
    }
};