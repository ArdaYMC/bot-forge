import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateEmbedding } from '@/lib/embeddings';

// Initialize Supabase client
// Note: In a real app, use Service Role Key for admin tasks, but here we reuse the client config
// or expect the user to be authenticated.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(req: NextRequest) {
    const supabase = createClient(supabaseUrl, supabaseKey);
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const botId = formData.get('botId') as string;

        if (!file || !botId) {
            return NextResponse.json({ error: 'File and botId are required' }, { status: 400 });
        }

        const text = await file.text(); // For now, assuming text files. Will add PDF/Docx support later if needed.

        // Simple chunking strategy
        const chunks = splitText(text, 1000, 200);

        const embeddings = [];
        for (const chunk of chunks) {
            const embedding = await generateEmbedding(chunk);
            embeddings.push({
                content: chunk,
                embedding,
                bot_id: botId,
                metadata: { filename: file.name }
            });
        }

        const { error } = await supabase.from('documents').insert(embeddings);

        if (error) {
            console.error('Supabase insert error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, count: embeddings.length });
    } catch (error: any) {
        console.error('Ingestion error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

function splitText(text: string, chunkSize: number, overlap: number): string[] {
    const chunks: string[] = [];
    let start = 0;
    while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        chunks.push(text.slice(start, end));
        start += chunkSize - overlap;
    }
    return chunks;
}
