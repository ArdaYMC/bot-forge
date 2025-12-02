import { streamText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
    const { messages, system_prompt, model, knowledgeBase, useWebSearch, apiKey } = await req.json();

    console.log('=== API Chat Request (Google) ===');
    console.log('Model:', model);
    console.log('Web Search:', useWebSearch);

    // Construct a rich system prompt
    let fullSystemPrompt = system_prompt || "You are a helpful assistant.";

    // RAG: Generate embedding for the last user message and search for relevant documents
    if (knowledgeBase) {
        try {
            const lastUserMessage = messages[messages.length - 1];
            if (lastUserMessage.role === 'user') {
                // Dynamic import to avoid circular dependencies if any, though not strictly needed here
                const { generateEmbedding } = await import('@/lib/embeddings');
                const embedding = await generateEmbedding(lastUserMessage.content);

                // Initialize Supabase client
                const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
                const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
                const supabase = createClient(supabaseUrl, supabaseKey);

                const { data: documents } = await supabase.rpc('match_documents', {
                    query_embedding: embedding,
                    match_threshold: 0.5,
                    match_count: 5,
                    filter_bot_id: knowledgeBase
                });

                if (documents && documents.length > 0) {
                    const contextText = documents.map((doc: any) => doc.content).join("\n---\n");
                    fullSystemPrompt += `\n\nRELEVANT CONTEXT FROM KNOWLEDGE BASE:\n${contextText}\n\nUse the above context to answer questions if relevant.`;
                    console.log("Found relevant documents:", documents.length);
                }
            }
        } catch (error) {
            console.error("RAG Error:", error);
        }
    }

    // Use Gemini model (defaulting to gemini-2.5-flash if not specified or if invalid)
    let modelName = 'gemini-2.5-flash';

    if (model && model.toLowerCase().includes('gemini')) {
        modelName = model;
        if (modelName.includes('models/')) modelName = modelName.replace('models/', '');
        if (modelName.includes('-latest')) modelName = modelName.replace('-latest', '');
        if (modelName === 'gemini-1.5-flash') modelName = 'gemini-2.5-flash';
    }

    // Convert messages to CoreMessage format
    const coreMessages = messages.map((m: any) => {
        if (m.experimental_attachments && m.experimental_attachments.length > 0) {
            const content = [
                { type: 'text', text: m.content },
                ...m.experimental_attachments.map((a: any) => ({
                    type: 'image',
                    image: a.url,
                }))
            ];
            return { role: m.role, content };
        }
        return { role: m.role, content: m.content };
    });

    console.log(`Incoming model: ${model}, Using model: ${modelName}`);

    try {
        // Initialize Google provider with user's API key if provided, otherwise use default
        const googleProvider = createGoogleGenerativeAI({
            apiKey: apiKey || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        });

        const result = await streamText({
            // @ts-expect-error - The Google provider types might not yet reflect the settings object
            model: googleProvider(modelName, {
                useSearchGrounding: useWebSearch
            }),
            messages: coreMessages,
            system: fullSystemPrompt,
            temperature: 0.7,
        });
        return result.toTextStreamResponse();
    } catch (error: any) {
        console.error(`Error with model ${modelName}:`, error);

        // Fallback logic
        if (modelName !== 'gemini-2.0-flash') {
            console.log('Falling back to gemini-2.0-flash...');
            const googleProvider = createGoogleGenerativeAI({
                apiKey: apiKey || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
            });

            const fallbackResult = await streamText({
                model: googleProvider('gemini-2.0-flash'),
                messages: coreMessages,
                system: fullSystemPrompt,
                temperature: 0.7,
            });
            return fallbackResult.toTextStreamResponse();
        }

        throw error;
    }
}
