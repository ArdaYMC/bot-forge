import { extractTextFromPDF } from "./pdf-utils";
import mammoth from "mammoth";

export async function extractTextFromDocx(file: File): Promise<string> {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value;
    } catch (error) {
        console.error("Error extracting text from Docx:", error);
        throw new Error("Word dosyası okunamadı.");
    }
}

export async function extractTextFromFile(file: File): Promise<string> {
    if (file.type === "application/pdf") {
        return await extractTextFromPDF(file);
    } else if (
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        file.name.endsWith(".docx")
    ) {
        return await extractTextFromDocx(file);
    } else if (file.type === "text/plain") {
        return await file.text();
    } else {
        throw new Error("Desteklenmeyen dosya formatı. Lütfen .pdf, .docx veya .txt yükleyin.");
    }
}
