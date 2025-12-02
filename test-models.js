const { createGoogleGenerativeAI } = require('@ai-sdk/google');
const { generateText } = require('ai');
// API Key
// Run with: node --env-file=.env.local test-models.js

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!apiKey) {
    console.error("HATA: GOOGLE_GENERATIVE_AI_API_KEY bulunamadı. Lütfen .env.local dosyasını kontrol edin.");
    process.exit(1);
}

const google = createGoogleGenerativeAI({
    apiKey: apiKey,
});

async function testModels() {
    const modelsToCheck = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-1.5-pro-latest",
        "gemini-pro",
        "gemini-2.0-flash-exp"
    ];

    console.log("Modeller test ediliyor...");

    for (const modelName of modelsToCheck) {
        try {
            // models/ prefix'i ekleyerek ve eklemeden deneyelim
            const fullModelName = modelName.startsWith('models/') ? modelName : `models/${modelName}`;

            // Basit bir generateText çağrısı (stream değil)
            // Not: require('ai') commonjs modülünde sorun çıkarabilir, bu yüzden dinamik import kullanacağız veya
            // basitçe fetch ile test edeceğiz. SDK ile uğraşmak yerine REST API daha garanti.

            const url = `https://generativelanguage.googleapis.com/v1beta/${fullModelName}:generateContent?key=${apiKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: "Test" }] }]
                })
            });

            if (response.ok) {
                console.log(`✅ ${modelName}: ÇALIŞIYOR`);
            } else {
                const data = await response.json();
                console.log(`❌ ${modelName}: HATA - ${data.error?.message?.split('.')[0]}`);
            }

        } catch (error) {
            console.log(`❌ ${modelName}: AĞ HATASI`);
        }
    }
}

testModels();
