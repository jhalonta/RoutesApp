import { logInfo, logError } from '@/utils/logger';

export const mapService = {
    map: null,
    apiKey: 'AIzaSyCqeDMZ3EMF5NKGTZjFcAmsc18Vfq45_Xo',
    apiLoaded: false,

    async loadGoogleMapsApi() {
        try {
            if (this.apiLoaded) return Promise.resolve();

            logInfo('Cargando API de Google Maps');

            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&callback=initGoogleMapsCallback`;
                script.async = true;
                script.defer = true;

                window.initGoogleMapsCallback = () => {
                    this.apiLoaded = true;
                    logInfo('API de Google Maps cargada correctamente');
                    resolve();
                };

                script.onerror = (error) => {
                    logError('Error al cargar la API de Google Maps');
                    reject(error);
                };

                document.head.appendChild(script);
            });
        } catch (error) {
            logError('Error al cargar la API de Google Maps: ' + error.message);
            throw error;
        }
    },

    async initializeMap(elementId, options = {}) {
        try {
            if (!this.apiLoaded) {
                await this.loadGoogleMapsApi();
            }

            const defaultOptions = {
                center: { lat: 19.432608, lng: -99.133209 },
                zoom: 12,
                mapTypeId: google.maps.MapTypeId.ROADMAP
            };

            const mapOptions = { ...defaultOptions, ...options };

            logInfo('Inicializando mapa');
            const mapElement = document.getElementById(elementId);

            if (!mapElement) {
                throw new Error(`No se encontró el elemento con id: ${elementId}`);
            }

            this.map = new google.maps.Map(mapElement, mapOptions);
            return this.map;
        } catch (error) {
            logError('Error al inicializar el mapa: ' + error.message);
            throw error;
        }
    },

    async getRoute(origin, destination, transportType = 'DRIVING') {
        try {
            if (!this.map) {
                throw new Error('El mapa no ha sido inicializado');
            }

            logInfo(`Calculando ruta de ${origin} a ${destination} usando ${transportType}`);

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
    },

    addMarker(position, options = {}) {
        if (!this.map) {
            throw new Error('El mapa no ha sido inicializado');
        }

        const marker = new google.maps.Marker({
            position,
            map: this.map,
            ...options
        });

        return marker;
    }
};