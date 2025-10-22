import { GoogleGenAI, Type } from "@google/genai";
import { fileToBase64 } from "../utils/fileUtils";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function extractTableFromFile(file: File): Promise<string[][]> {
    try {
        const base64Data = await fileToBase64(file);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: file.type,
                            data: base64Data,
                        },
                    },
                    {
                        text: 'Analyze the file and extract any tabular data. The first row should be the header. Return the data as a JSON object following the provided schema. If no table is found, return an empty array for "table_data".',
                    },
                ],
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        table_data: {
                            type: Type.ARRAY,
                            description: "An array of arrays, where each inner array represents a row of the table. The first inner array should be the table header.",
                            items: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.STRING,
                                    description: "A single cell value from the table.",
                                },
                            },
                        },
                    },
                },
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        if (result.table_data && Array.isArray(result.table_data)) {
            return result.table_data;
        }

        return [];

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to extract data from the file. The AI model could not process the request.");
    }
}

export async function extractTextFromFile(file: File): Promise<string> {
     try {
        const base64Data = await fileToBase64(file);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: file.type,
                            data: base64Data,
                        },
                    },
                    {
                        text: 'Extract all text content from this file. Format it cleanly with paragraphs, lists, and appropriate line breaks to be readable in a document.',
                    },
                ],
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to extract text from the file. The AI model could not process the request.");
    }
}