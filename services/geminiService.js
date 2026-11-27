const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Liste ordonnée des modèles Gemini à tester en cas de surcharge (503 Service Unavailable)
 * gemini-3.5-flash-lite et gemini-3.1-flash-lite sont extrêmement véloces et fiables.
 */
const DEFAULT_CANDIDATE_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash'
];

/**
 * Exécute une génération de contenu avec Gemini avec bascule automatique (fallback)
 * et retry en cas d'erreur 503 / 429 ou indisponibilité temporaire d'un modèle.
 *
 * @param {Object} options
 * @param {string} options.apiKey
 * @param {string|Array} options.content - Le texte ou le payload de contenu
 * @param {Array<string>} [options.models] - Liste personnalisée de modèles prioritaires
 * @param {number} [options.timeoutMs] - Délai max par tentative (défaut 25000ms)
 * @returns {Promise<{text: string, modelUsed: string}>}
 */
async function generateWithFallback({ apiKey, content, models = DEFAULT_CANDIDATE_MODELS, timeoutMs = 25000 }) {
    if (!apiKey) {
        throw new Error('Clé API Gemini non configurée');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    let lastError = null;

    for (const modelName of models) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            
            const genPromise = model.generateContent(content);
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error(`Timeout sur le modèle ${modelName}`)), timeoutMs)
            );

            const result = await Promise.race([genPromise, timeoutPromise]);
            const response = await result.response;
            const text = response.text();

            if (text && text.trim().length > 0) {
                return { text, modelUsed: modelName };
            }
        } catch (err) {
            lastError = err;
            console.warn(`[GeminiService] Modèle ${modelName} a échoué (${err.status || err.message}). Essai du modèle suivant...`);
        }
    }

    throw lastError || new Error('Aucun modèle Gemini disponible');
}

module.exports = {
    DEFAULT_CANDIDATE_MODELS,
    generateWithFallback
};
