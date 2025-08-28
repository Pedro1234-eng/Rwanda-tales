import { GoogleGenAI, Type } from "@google/genai";
import type { GenerationParams, StoryData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getWordCount = (length: 'Short' | 'Medium' | 'Long'): string => {
    switch (length) {
        case 'Short': return 'around 300';
        case 'Medium': return 'around 500-700';
        case 'Long': return 'around 1000';
    }
};

const storySchema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING,
            description: "A creative and engaging title for the fairy tale."
        },
        story: {
            type: Type.STRING,
            description: "The full text of the fairy tale."
        },
        moral: {
            type: Type.STRING,
            description: "A clear and concise moral lesson derived from the story."
        },
        quiz: {
            type: Type.ARRAY,
            description: "A list of 3 multiple-choice questions about the story.",
            items: {
                type: Type.OBJECT,
                properties: {
                    question: {
                        type: Type.STRING,
                        description: "The question text."
                    },
                    options: {
                        type: Type.ARRAY,
                        description: "An array of 4 possible answers (strings), one of which is correct.",
                        items: { type: Type.STRING }
                    },
                    correctAnswer: {
                        type: Type.STRING,
                        description: "The exact string of the correct answer from the options."
                    }
                },
                required: ["question", "options", "correctAnswer"]
            }
        }
    },
    required: ["title", "story", "moral", "quiz"]
};

export const generateStoryAndImage = async (params: GenerationParams): Promise<{ storyData: StoryData | null, imageUrl: string | null }> => {
    try {
        const { topic, ageGroup, language, storyLength } = params;
        const wordCount = getWordCount(storyLength);

        const prompt = `Write a culturally rich Rwandan-style fairy tale.
        - Topic: ${topic}
        - Target Age Group: ${ageGroup} (children ages ${ageGroup === 'P1-P3' ? '6-9' : '9-12'})
        - Language: ${language}
        - Length: ${wordCount} words
        - Core requirements: The story must be engaging, imaginative, and set in a context that reflects Rwandan culture, landscapes, or values. It must conclude with a clear moral lesson.
        - Output Format: Generate a JSON object that strictly follows the provided schema.
        `;

        // Generate Story
        const storyResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: storySchema,
            },
        });

        const storyText = storyResponse.text;
        if (!storyText) {
            throw new Error("API returned an empty story response.");
        }
        
        let parsedStoryData: StoryData;
        try {
            parsedStoryData = JSON.parse(storyText);
        } catch(e: unknown) {
            console.error("Failed to parse JSON response:", storyText);
            throw new Error("The AI returned an invalid story format. Please try again.");
        }


        // Generate Image
        const imagePrompt = `A vibrant, simple, and kid-friendly digital illustration for a Rwandan fairy tale titled "${parsedStoryData.title}". The style should be colorful and magical, inspired by East African art. Depict a key scene from the story. Avoid text.`;
        
        const imageResponse = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: imagePrompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '16:9',
            },
        });

        const base64ImageBytes = imageResponse.generatedImages[0]?.image.imageBytes;
        const imageUrl = base64ImageBytes ? `data:image/png;base64,${base64ImageBytes}` : null;

        return { storyData: parsedStoryData, imageUrl };

    } catch (err: unknown) {
        console.error("Error in generateStoryAndImage:", err);
        const message = err instanceof Error ? err.message : String(err);
        throw new Error(`Failed to generate tale. The request may have been blocked. Please check your prompt or try again later. Original error: ${message}`);
    }
};
