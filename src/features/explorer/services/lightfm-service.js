import { logInfo, logError } from '@/utils/logger'
import {
    convertDestinationToNumeric,
    convertPreferencesToNumeric,
    loadCSVData,
    createUserFeatureIndices,
    createItemFeatureIndices
} from '@/features/explorer/utils/data-converter'

export class LightfmService {
    constructor(config = {}) {
        this.tf = window.tf
        this.config = {
            numFactors: config.numFactors ?? 32,
            epochs: config.epochs ?? 30,
            learningRate: config.learningRate ?? 0.05,
            l2Reg: config.l2Reg ?? 1e-4,
            loss: config.loss ?? 'warp',
            maxSampled: config.maxSampled ?? 32,
            batchSize: config.batchSize ?? 64
        }
        this.numItems = 0
        this.numFeatures = 28
        this.itemEmbeddings = null
        this.featureEmbeddings = null
        this.itemBiases = null
        this.destinations = null
        this.isReady = false
    }

    _initWeights(numItems) {
        const scale = 0.1
        const f = this.config.numFactors
        this.itemEmbeddings = this.tf.variable(this.tf.randomNormal([numItems, f], 0, scale))
        this.featureEmbeddings = this.tf.variable(this.tf.randomNormal([this.numFeatures, f], 0, scale))
        this.itemBiases = this.tf.variable(this.tf.zeros([numItems]))
    }

    _userRep(userFeatureIdx) {
        return this.tf.tidy(() => {
            if (userFeatureIdx.length) {
                return this.tf.sum(this.tf.gather(this.featureEmbeddings, userFeatureIdx), 0)
            }
            return this.tf.zeros([this.config.numFactors])
        })
    }

    _itemRep(itemIdx, itemFeatureIdx) {
        return this.tf.tidy(() => {
            const itemEmb = this.tf.gather(this.itemEmbeddings, itemIdx)
            const featEmb = itemFeatureIdx.length
                ? this.tf.sum(this.tf.gather(this.featureEmbeddings, itemFeatureIdx), 0)
                : this.tf.zerosLike(itemEmb)
            return this.tf.add(itemEmb, featEmb)
        })
    }

    predict(userFeatureIdx, itemIdx, itemFeatureIdx) {
        return this.tf.tidy(() => {
            const u = this._userRep(userFeatureIdx)
            const v = this._itemRep(itemIdx, itemFeatureIdx)
            const score = this.tf.sum(this.tf.mul(u, v))
            const bias = this.tf.gather(this.itemBiases, itemIdx)
            return this.tf.sigmoid(this.tf.add(score, bias))
        })
    }

    _findHardNegative(userFeatIdx, posItem, allItemFeat, posScore) {
        let nTrials = 0
        let negItem
        let negScore = null
        const posScoreValue = posScore.dataSync()[0]
        do {
            if (negScore) negScore.dispose()
            negItem = Math.floor(Math.random() * this.numItems)
            if (negItem === posItem) continue
            nTrials++
            negScore = this.predict(userFeatIdx, negItem, allItemFeat[negItem])
            const negScoreValue = negScore.dataSync()[0]
            if (negScoreValue + 1 > posScoreValue) {
                break
            }
        } while (nTrials < this.config.maxSampled)
        return { negItem, negScore, nTrials }
    }

    _computeLossWithHardNegative(userFeatIdx, posItem, allItemFeat) {
        return this.tf.tidy(() => {
            const posScore = this.predict(userFeatIdx, posItem, allItemFeat[posItem])
            const { negScore, nTrials } = this._findHardNegative(userFeatIdx, posItem, allItemFeat, posScore)
            const margin = this.tf.maximum(
                this.tf.scalar(0),
                this.tf.add(this.tf.sub(negScore, posScore), this.tf.scalar(1))
            )
            const rankWeight = Math.log(nTrials + 1)
            const baseLoss = this.tf.mul(margin, this.tf.scalar(rankWeight))
            const itemEmbSq = this.tf.sum(this.tf.square(this.itemEmbeddings))
            const featEmbSq = this.tf.sum(this.tf.square(this.featureEmbeddings))
            const l2Loss = this.tf.mul(
                this.tf.scalar(this.config.l2Reg),
                this.tf.add(itemEmbSq, featEmbSq)
            )
            return this.tf.add(baseLoss, l2Loss)
        })
    }

    async train(destinations, csvPath) {
        try {
            this.destinations = destinations
            logInfo('Cargando datos CSV para entrenamiento...')
            const data = await loadCSVData(csvPath)
            if (!data || data.length === 0) {
                throw new Error('No se pudieron cargar los datos CSV. El archivo está vacío o no se pudo acceder.')
            }
            logInfo(`Datos CSV cargados exitosamente: ${data.length} ejemplos de entrenamiento`)
            this.numItems = destinations.length
            const itemFeat = {}
            const destNumeric = {}
            destinations.forEach((d, i) => {
                destNumeric[i] = convertDestinationToNumeric(d)
                itemFeat[i] = createItemFeatureIndices(destNumeric[i])
            })
            this._initWeights(this.numItems)
            const optim = this.tf.train.adam(this.config.learningRate)
            const trainingPairs = []
            data.forEach(sample => {
                const userNumeric = convertPreferencesToNumeric ? convertPreferencesToNumeric(sample) : sample
                const uFeatIdx = createUserFeatureIndices(userNumeric)
                destinations.forEach((_, i) => {
                    const impRating = this._implicit(userNumeric, destNumeric[i], sample.rating)
                    if (impRating > 0.3) {
                        trainingPairs.push({ uFeatIdx, itemIdx: i, weight: impRating })
                    }
                })
            })
            logInfo(`Total de pares de entrenamiento: ${trainingPairs.length}`)
            let previousLoss = Infinity
            let convergenceCount = 0
            const patience = 3
            for (let epoch = 0; epoch < this.config.epochs; epoch++) {
                let epochLoss = 0
                let updates = 0
                const shuffled = [...trainingPairs].sort(() => Math.random() - 0.5)
                const batchSize = this.config.batchSize
                for (let i = 0; i < shuffled.length; i += batchSize) {
                    const batch = shuffled.slice(i, Math.min(i + batchSize, shuffled.length))
                    for (const { uFeatIdx, itemIdx } of batch) {
                        const grads = this.tf.variableGrads(() =>
                            this._computeLossWithHardNegative(uFeatIdx, itemIdx, itemFeat)
                        )
                        optim.applyGradients(grads.grads)
                        Object.values(grads.grads).forEach(t => t.dispose())
                        const lossValue = grads.value.dataSync()[0]
                        epochLoss += lossValue
                        grads.value.dispose()
                        updates++
                    }
                    if (updates % 200 === 0) {
                        await this.tf.nextFrame()
                    }
                }
                const avgLoss = epochLoss / Math.max(updates, 1)
                if (epoch % 5 === 0) {
                    logInfo(`Época ${epoch}: Loss=${avgLoss.toFixed(4)}`)
                    if (Math.abs(previousLoss - avgLoss) < 0.001) {
                        convergenceCount++
                        if (convergenceCount >= patience) {
                            logInfo('Convergencia alcanzada, deteniendo entrenamiento')
                            break
                        }
                    } else {
                        convergenceCount = 0
                    }
                    previousLoss = avgLoss
                }
                await this.tf.nextFrame()
            }
            this.isReady = true
            logInfo('Entrenamiento completado')
            return this.exportModel()
        } catch (e) {
            logError('Error durante el entrenamiento:', e)
            throw e
        }
    }

    async recommend(userPrefs, k = 10) {
        if (!this.isReady) throw new Error('Modelo no entrenado')
        logInfo('=== PREFERENCIAS RECIBIDAS EN recommend() ===')
        logInfo('userPrefs: ' + JSON.stringify(userPrefs))
        const uFeatIdx = createUserFeatureIndices(userPrefs)
        logInfo('uFeatIdx: ' + JSON.stringify(uFeatIdx))
        const scores = await Promise.all(
            this.destinations.map(async (d, i) => {
                const iFeatIdx = createItemFeatureIndices(convertDestinationToNumeric(d))
                const scoreTensor = this.predict(uFeatIdx, i, iFeatIdx)
                const scoreValue = await scoreTensor.data()
                scoreTensor.dispose()
                return { id: d.id, score: scoreValue[0], nombre: d.nombre }
            })
        )
        logInfo('=== SCORES CALCULADOS ===')
        scores.forEach(s => {
            logInfo(`${s.nombre}: ${(s.score * 100).toFixed(2)}%`)
        })
        const sortedScores = scores.sort((a, b) => b.score - a.score)
        logInfo('=== TOP RECOMENDACIONES ===')
        sortedScores.slice(0, k).forEach((s, idx) => {
            logInfo(`${idx + 1}. ${s.nombre}: ${(s.score * 100).toFixed(2)}%`)
        })
        return sortedScores.slice(0, k).map((o, idx, arr) => ({
            id: o.id,
            score: Math.round(o.score * 100),
            priority: idx === 0 && o.score > 0.6 ? 'alta' : o.score > 0.4 ? 'media' : 'baja',
            confidence: Math.round(
                ((o.score - arr[arr.length - 1].score) / (arr[0].score - arr[arr.length - 1].score + 1e-5)) *
                100
            )
        }))
    }

    _implicit(u, item, base) {
        let s = 0
        const w = { categories: 0.35, duration: 0.2, difficulty: 0.2, activities: 0.25 }
        if (u.categories?.length && item.categories?.length) {
            const cats = u.categories.filter(c => item.categories.includes(c))
            s += (cats.length / u.categories.length) * w.categories
        }
        if (u.duration === item.duration) s += w.duration
        if (u.difficulty === item.difficulty) s += w.difficulty
        if (u.activities?.length && item.activities?.length) {
            const acts = u.activities.filter(a => item.activities.includes(a))
            s += (acts.length / u.activities.length) * w.activities
        }
        return s * 0.4 + (base / 5) * 0.6
    }

    async exportModel() {
        if (!this.isReady) throw new Error('Modelo no entrenado')
        return {
            version: '1.0',
            timestamp: new Date().toISOString(),
            config: this.config,
            numItems: this.numItems,
            numFeatures: this.numFeatures,
            weights: {
                itemEmbeddings: await this.itemEmbeddings.array(),
                featureEmbeddings: await this.featureEmbeddings.array(),
                itemBiases: await this.itemBiases.array()
            }
        }
    }

    async importModel(m) {
        try {
            this.config = m.config
            this.numItems = m.numItems
            this.numFeatures = m.numFeatures
            this.itemEmbeddings = this.tf.variable(this.tf.tensor2d(m.weights.itemEmbeddings))
            this.featureEmbeddings = this.tf.variable(this.tf.tensor2d(m.weights.featureEmbeddings))
            this.itemBiases = this.tf.variable(this.tf.tensor1d(m.weights.itemBiases))
            this.isReady = true
            logInfo('Modelo importado exitosamente')
            return true
        } catch (e) {
            logError('Error en importación: ' + e.message, e)
            return false
        }
    }

    setDestinations(destinations) {
        this.destinations = destinations
    }

    cleanup() {
        if (this.itemEmbeddings) this.itemEmbeddings.dispose()
        if (this.featureEmbeddings) this.featureEmbeddings.dispose()
        if (this.itemBiases) this.itemBiases.dispose()
        this.isReady = false
    }
}

export default LightfmService