import { logInfo, logError, logDebug } from '@/utils/logger';

const MAPPINGS = {
    categories: {
        'cultural': 0,
        'naturaleza': 1,
        'aventura': 2,
        'historia': 3,
        'relax': 4,
        'familiar': 5,
        'trekking': 6
    },
    duration: {
        'half-day': 0,
        'half-day-plus': 1,
        'full-day': 2,
        'multi-day': 3
    },
    difficulty: {
        'low': 0,
        'moderate': 1,
        'high': 2
    },
    activities: {
        'swimming': 0,
        'photography': 1,
        'gastronomy': 2,
        'crafts': 3,
        'hiking': 4,
        'wildlife': 5
    },
    travelWith: {
        'solo': 0,
        'couple': 1,
        'family': 2,
        'friends': 3,
        'group': 4
    },
    budget: {
        'economic': 0,
        'moderate': 1,
        'premium': 2
    }
};

const ACTIVITY_KEYWORDS = {
    0: ['nadar', 'bañar', 'piscina'],
    1: ['fotograf', 'foto'],
    2: ['gastronom', 'comida', 'cocina', 'plato'],
    3: ['artesanía', 'artesanal', 'tejido', 'cerámica'],
    4: ['senderismo', 'trekking', 'camina'],
    5: ['fauna', 'animal', 'observar aves', 'wildlife']
};

export function convertPreferencesToNumeric(preferences) {
    try {
        const numericPreferences = {
            categories: [],
            duration: 0,
            difficulty: 0,
            activities: [],
            travelWith: 0,
            budget: 0
        };

        if (preferences.categories && Array.isArray(preferences.categories)) {
            numericPreferences.categories = preferences.categories
                .map(cat => MAPPINGS.categories[cat])
                .filter(num => num !== undefined);
        }

        if (preferences.duration !== undefined) {
            numericPreferences.duration = MAPPINGS.duration[preferences.duration] || 0;
        }

        if (preferences.difficulty !== undefined) {
            numericPreferences.difficulty = MAPPINGS.difficulty[preferences.difficulty] || 0;
        }

        if (preferences.activities && Array.isArray(preferences.activities)) {
            numericPreferences.activities = preferences.activities
                .map(act => MAPPINGS.activities[act])
                .filter(num => num !== undefined);
        }

        if (preferences.travelWith !== undefined) {
            numericPreferences.travelWith = MAPPINGS.travelWith[preferences.travelWith] || 0;
        }

        if (preferences.budget !== undefined) {
            numericPreferences.budget = MAPPINGS.budget[preferences.budget] || 0;
        }

        return numericPreferences;

    } catch (error) {
        logError('Error convirtiendo preferencias a numérico:', error);
        return {
            categories: [],
            duration: 0,
            difficulty: 0,
            activities: [],
            travelWith: 0,
            budget: 0
        };
    }
}

export function convertDestinationToNumeric(destination) {
    const dest = destination.vista_previa || destination;
    const info = destination.informacion_completa || {};

    const activities = new Set();
    const queHacer = info.que_hacer || [];

    queHacer.forEach(actividad => {
        const actividadLower = actividad.toLowerCase();
        Object.entries(ACTIVITY_KEYWORDS).forEach(([numCode, keywords]) => {
            if (keywords.some(keyword => actividadLower.includes(keyword))) {
                activities.add(parseInt(numCode));
            }
        });
    });

    const categoriesNum = [];
    (dest.categorias || []).forEach(cat => {
        const num = MAPPINGS.categories[cat];
        if (num !== undefined) categoriesNum.push(num);
    });

    let durationNum = 0;
    if (dest.tiempo_estimado) {
        const tiempoLower = dest.tiempo_estimado.toLowerCase();
        if (tiempoLower.includes('2-3 horas')) durationNum = 0;
        else if (tiempoLower.includes('4-5 horas')) durationNum = 1;
        else if (tiempoLower.includes('día completo')) durationNum = 2;
        else if (tiempoLower.includes('varios días')) durationNum = 3;
    }

    let difficultyNum = 0;
    const diff = info.accesibilidad?.dificultad_fisica?.toLowerCase();
    if (diff) {
        if (diff.includes('baja')) difficultyNum = 0;
        else if (diff.includes('moderada')) difficultyNum = 1;
        else if (diff.includes('alta')) difficultyNum = 2;
    }

    return {
        id: destination.id,
        categories: categoriesNum,
        duration: durationNum,
        difficulty: difficultyNum,
        activities: Array.from(activities)
    };
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    let inArray = false;
    let bracketCount = 0;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"' && (i === 0 || line[i-1] === ',' || i === line.length - 1 || line[i+1] === ',')) {
            inQuotes = !inQuotes;
        } else if (char === '[' && !inQuotes) {
            inArray = true;
            bracketCount++;
            current += char;
        } else if (char === ']' && !inQuotes && inArray) {
            bracketCount--;
            current += char;
            if (bracketCount === 0) {
                inArray = false;
            }
        } else if (char === ',' && !inQuotes && !inArray) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }

    if (current) {
        result.push(current.trim());
    }

    return result;
}

export async function loadCSVData(csvPath) {
    try {
        logDebug(`Intentando cargar CSV desde: ${csvPath}`);

        const response = await fetch(csvPath);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const text = await response.text();

        if (!text || text.trim().length === 0) {
            throw new Error('El archivo CSV está vacío');
        }

        const lines = text.trim().split('\n').map(line => line.trim()).filter(line => line.length > 0);

        if (lines.length < 2) {
            throw new Error('El archivo CSV no tiene datos (solo encabezados o menos)');
        }

        const headers = parseCSVLine(lines[0]);
        logDebug(`Headers CSV: ${headers.join(', ')}`);

        const data = [];

        for (let lineIndex = 1; lineIndex < lines.length; lineIndex++) {
            try {
                const values = parseCSVLine(lines[lineIndex]);

                if (values.length !== headers.length) {
                    logError(`Línea ${lineIndex + 1} tiene ${values.length} columnas, se esperaban ${headers.length}`);
                    continue;
                }

                const row = {};

                headers.forEach((header, i) => {
                    let value = values[i]?.replace(/^"|"$/g, '').trim() || '';

                    if (['categories', 'activities'].includes(header)) {
                        try {
                            row[header] = JSON.parse(value);
                            if (!Array.isArray(row[header])) {
                                throw new Error('No es un array');
                            }
                        } catch (e) {
                            logError(`Error parseando JSON en línea ${lineIndex + 1}, columna ${header}: ${value}`);
                            row[header] = [];
                        }
                    } else if (header === 'rating') {
                        row[header] = parseFloat(value) || 0;
                    } else {
                        row[header] = parseInt(value) || 0;
                    }
                });

                data.push(row);

            } catch (error) {
                logError(`Error procesando línea ${lineIndex + 1} del CSV: ${error.message}`);
            }
        }

        logInfo(`CSV procesado exitosamente: ${data.length} registros válidos de ${lines.length - 1} líneas`);
        return data;

    } catch (error) {
        logError('Error cargando CSV:', error);
        throw error;
    }
}

export function createUserFeatureIndices(userData) {
    const indices = [];

    userData.categories.forEach(cat => indices.push(cat));
    indices.push(7 + userData.duration);
    indices.push(11 + userData.difficulty);
    userData.activities.forEach(act => indices.push(14 + act));
    indices.push(20 + userData.travelWith);
    indices.push(25 + userData.budget);

    return indices;
}

export function createItemFeatureIndices(itemData) {
    const indices = [];

    itemData.categories.forEach(cat => indices.push(cat));
    indices.push(7 + itemData.duration);
    indices.push(11 + itemData.difficulty);
    itemData.activities.forEach(act => indices.push(14 + act));

    return indices;
}