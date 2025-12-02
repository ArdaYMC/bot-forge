export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
    if (!text) return [];
    const chunks: string[] = [];
    let start = 0;
    while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        chunks.push(text.slice(start, end));
        start += chunkSize - overlap;
    }
    return chunks;
}

export function findRelevantChunks(query: string, text: string, topK: number = 3): string[] {
    const chunks = chunkText(text);
    if (chunks.length === 0) return [];

    // Simple keyword overlap scoring
    const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);

    const scoredChunks = chunks.map(chunk => {
        const chunkLower = chunk.toLowerCase();
        let score = 0;
        queryWords.forEach(word => {
            if (chunkLower.includes(word)) score++;
        });
        return { chunk, score };
    });

    // Sort by score descending
    scoredChunks.sort((a, b) => b.score - a.score);

    // Return top K chunks that have at least some relevance
    // If no relevance found, return the first chunk as fallback or nothing?
    // Let's return top K regardless, but maybe filter 0 scores if we had a vector DB.
    // For now, simple overlap might return 0 scores, let's just take top K.
    return scoredChunks.slice(0, topK).map(item => item.chunk);
}
