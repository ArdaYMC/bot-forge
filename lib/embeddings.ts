import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

const embeddingModel = google.textEmbeddingModel("text-embedding-004");

export const generateEmbedding = async (value: string): Promise<number[]> => {
    const input = value.replaceAll("\\n", " ");
    const { embedding } = await embed({
        model: embeddingModel,
        value: input,
    });
    return embedding;
};

export const generateEmbeddings = async (
    values: string[]
): Promise<number[][]> => {
    const { embeddings } = await embedMany({
        model: embeddingModel,
        values: values.map((v) => v.replaceAll("\\n", " ")),
    });
    return embeddings;
};
