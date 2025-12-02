// Run with: node --env-file=.env.local list-models.js
// Or install dotenv and use: require('dotenv').config({ path: '.env.local' });

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!apiKey) {
    console.error("HATA: GOOGLE_GENERATIVE_AI_API_KEY bulunamadı. Lütfen .env.local dosyasını kontrol edin.");
    process.exit(1);
}

async function listModels() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.models) {
            console.log("=== ERİŞİLEBİLİR MODELLER ===");
            data.models.forEach(model => {
                if (model.supportedGenerationMethods.includes("generateContent")) {
                    console.log(`- ${model.name} (${model.displayName})`);
                }
            });
        } else {
            console.log("Hata:", data);
        }
    } catch (error) {
        console.error("Bağlantı hatası:", error);
    }
}

listModels();
