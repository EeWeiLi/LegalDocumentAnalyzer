import { GoogleGenAI, Type } from '@google/genai';
import { ExtractedData, ChatMessage } from '../types.ts';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface FileData {
  base64Data: string;
  mimeType: string;
  name?: string;
}

export const extractLegalInfo = async (files: FileData[]): Promise<ExtractedData> => {
  try {
    const fileParts = files.map(file => ({
      inlineData: {
        mimeType: file.mimeType,
        data: file.base64Data,
      },
    }));

    const textPart = {
      text: `
        Analyze these legal documents. Act as an expert legal assistant.
        Extract the following information and provide it strictly in the JSON format specified in the schema. Consolidate information from all provided documents into a single response.
        - The name of the court.
        - The suit number.
        - A complete list of all plaintiffs.
        - A complete list of all defendants.
        - All items from any document indexes, including number, date, document description, and page numbers.
        - A list of signatories for each of the following agreements if present: "RDM Agreement", "Collaboration Agreement", and "Murabahah Agreement". For each signatory, provide their name and the party they are signing on behalf of.
        - Identify all clauses between the Collaboration Agreement and Murabahah Agreement in which there are cross-references made to either document. For each reference, detail the source agreement and clause, the referenced agreement, and a description of the reference.
      `,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [ textPart, ...fileParts ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            courtName: {
              type: Type.STRING,
              description: 'The full name of the court, e.g., "IN THE HIGH COURT OF KUALA LUMPUR (COMMERCIAL DIVISION)".'
            },
            suitNumber: {
              type: Type.STRING,
              description: 'The suit or case number, e.g., "WA-22M-70-03/2022".'
            },
            plaintiffs: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: 'The full name and identifier of a plaintiff.'
              },
              description: 'A list of all plaintiffs mentioned in the document.'
            },
            defendants: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: 'The full name and identifier of a defendant.'
              },
              description: 'A list of all defendants mentioned in the document.'
            },
            documentIndex: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  no: { type: Type.STRING, description: 'The item number from the index.' },
                  date: { type: Type.STRING, description: 'The date associated with the document in the index.' },
                  document: { type: Type.STRING, description: 'The description of the document in the index.' },
                  pages: { type: Type.STRING, description: 'The page range for the document in the index.' }
                },
                required: ['no', 'date', 'document', 'pages']
              },
              description: 'An array of all items found in the document index table.'
            },
            agreements: {
              type: Type.ARRAY,
              description: "A list of agreements and their signatories, specifically for RDM, Collaboration, and Murabahah agreements if present.",
              items: {
                type: Type.OBJECT,
                properties: {
                  agreementName: { type: Type.STRING, description: "The name of the agreement (e.g., 'RDM Agreement')." },
                  signatories: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING, description: "The name of the person signing." },
                        onBehalfOf: { type: Type.STRING, description: "The party the signatory is representing." }
                      },
                      required: ['name', 'onBehalfOf']
                    }
                  }
                },
                required: ['agreementName', 'signatories']
              }
            },
            crossReferences: {
              type: Type.ARRAY,
              description: "A list of cross-references found between the Collaboration and Murabahah agreements.",
              items: {
                type: Type.OBJECT,
                properties: {
                  sourceAgreement: { type: Type.STRING, description: "The agreement containing the cross-reference." },
                  sourceClause: { type: Type.STRING, description: "The clause number/title in the source agreement." },
                  referencedAgreement: { type: Type.STRING, description: "The agreement being referenced." },
                  description: { type: Type.STRING, description: "The text or description of the cross-reference." }
                },
                required: ['sourceAgreement', 'sourceClause', 'referencedAgreement', 'description']
              }
            }
          },
          required: ['courtName', 'suitNumber', 'plaintiffs', 'defendants', 'documentIndex']
        }
      }
    });

    const jsonString = response.text;
    const parsedData: ExtractedData = JSON.parse(jsonString);
    return parsedData;

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    if(error instanceof Error && error.message.includes("SAFETY")){
        throw new Error("Content was blocked due to safety policies. Please try a different document.");
    }
    throw new Error('Failed to extract information from the document.');
  }
};

export const askQuestion = async (
  files: FileData[], 
  prompt: string, 
  model: string,
  chatHistory: ChatMessage[]
): Promise<string> => {
  try {
    const fileParts = files.map(file => ({
      inlineData: {
        mimeType: file.mimeType,
        data: file.base64Data,
      },
    }));

    const fileNames = files.map(f => `\`${f.name}\``).join(', ');
    
    const systemInstruction = `You are a helpful legal assistant. You have been provided with the following documents for the current user query: ${fileNames}.
Based ONLY on the content of these documents and the conversation history, answer the user's query.
When you use information from one of the provided documents, you MUST cite the document by its file name (e.g., "According to \`some_document.pdf\`, the agreement was signed on..."). This is crucial for verification.
If the documents do not contain the answer, state that the information is not available in the provided context. Do NOT use outside knowledge or web search.
Maintain context from the previous turns of the conversation.`;

    const history = chatHistory.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
    }));

    const contents = [
        ...history,
        {
            role: 'user' as const,
            parts: [
                { text: prompt },
                ...fileParts,
            ],
        },
    ];
    
    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction: systemInstruction
      }
    });

    return response.text;

  } catch (error) {
    console.error('Error calling Gemini API for question:', error);
    if(error instanceof Error && error.message.includes("SAFETY")){
        throw new Error("Content was blocked due to safety policies. Please try a different question or document.");
    }
    throw new Error('Failed to get an answer from the model.');
  }
};