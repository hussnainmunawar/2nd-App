
import { GoogleGenAI, Type } from "@google/genai";
import { Job, CVData } from "../types";

// Security Enhancement: Input sanitization and payload capping
const sanitizeInput = (input: string, maxLength: number = 5000): string => {
  if (!input) return "";
  // Basic XSS prevention and length limiting
  return input.trim().substring(0, maxLength).replace(/<[^>]*>?/gm, '');
};

// Fix: Removed global instantiation to follow guidelines of instantiating GoogleGenAI inside functions
// to ensure it always uses the most up-to-date API key.

export const findJobsFromCV = async (
  cvData: CVData, 
  preferences?: { location?: string; salary?: string }
): Promise<{ jobs: Job[]; links: { title: string; uri: string }[] }> => {
  // Fix: Instantiate GoogleGenAI inside the function as recommended
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const safeSummary = sanitizeInput(cvData.summary, 10000);
  const safeLocation = sanitizeInput(preferences?.location || "");
  const safeSalary = sanitizeInput(preferences?.salary || "");

  const prefString = [
    safeLocation ? `Preferred Location: ${safeLocation}` : '',
    safeSalary ? `Salary Expectation: ${safeSalary}` : ''
  ].filter(Boolean).join('. ');

  const prompt = `Based on this candidate's profile, find 5 real, recent job openings on platforms like LinkedIn, Indeed, Glassdoor, and Wellfound.
  Candidate Summary: ${safeSummary}
  Skills: ${cvData.skills.map(s => sanitizeInput(s)).join(', ')}
  Experience: ${JSON.stringify(cvData.experience)}
  ${prefString ? `\nSearch Constraints: ${prefString}` : ''}
  
  Format the results as a list of jobs with title, company, location, and a brief explanation of why they fit the candidate's skills and preferences.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || "";
  const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || 'Job Link',
    uri: chunk.web?.uri || ''
  })).filter((l: any) => l.uri) || [];

  const jobs: Job[] = text.split('\n\n').slice(0, 5).map((block, i) => ({
    title: sanitizeInput(block.split('\n')[0].replace(/^\d+\.\s*/, ''), 100) || 'Job Position',
    company: 'See Link',
    location: 'Remote/Office',
    link: links[i]?.uri || '#',
    platform: 'Search Result',
    snippet: sanitizeInput(block, 1000)
  }));

  return { jobs, links };
};

export const parseUnstructuredCV = async (text: string): Promise<CVData> => {
  // Fix: Instantiate GoogleGenAI inside the function as recommended
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const safeText = sanitizeInput(text, 15000);
  const prompt = `Parse the following raw CV text into a structured JSON format. 
  Text: ${safeText}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          email: { type: Type.STRING },
          phone: { type: Type.STRING },
          summary: { type: Type.STRING },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                company: { type: Type.STRING },
                role: { type: Type.STRING },
                period: { type: Type.STRING },
                desc: { type: Type.STRING }
              }
            }
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                school: { type: Type.STRING },
                degree: { type: Type.STRING },
                year: { type: Type.STRING }
              }
            }
          },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["fullName", "email", "phone", "summary", "experience", "education", "skills"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const getCareerAdvice = async (history: { role: string; content: string }[]): Promise<string> => {
  // Fix: Instantiate GoogleGenAI inside the function as recommended
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const safeHistory = history.map(h => `${h.role}: ${sanitizeInput(h.content, 2000)}`).join('\n');
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: safeHistory,
    config: {
      systemInstruction: "You are a world-class career counselor for students. Ask probing questions, provide encouraging feedback, and suggest specific paths based on their interests. Use Markdown for formatting. If you suggest a path, explain the 'Why' and 'How'."
    }
  });
  return response.text || "I'm sorry, I couldn't process that advice.";
};

export const analyzeCareerData = async (answers: string[]): Promise<any> => {
  // Fix: Instantiate GoogleGenAI inside the function as recommended
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const safeAnswers = answers.map(a => sanitizeInput(a, 500)).join('. ');
  const prompt = `Analyze the following student interests and provide a structured JSON of 5 potential career metrics for a radar chart.
  Interests: ${safeAnswers}
  
  Respond ONLY with valid JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            A: { type: Type.NUMBER },
            fullMark: { type: Type.NUMBER }
          },
          required: ["subject", "A", "fullMark"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const generateCareerRoadmap = async (answers: string[]): Promise<any> => {
  // Fix: Instantiate GoogleGenAI inside the function as recommended
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const safeAnswers = answers.map(a => sanitizeInput(a, 500)).join('. ');
  const prompt = `Based on these student answers: ${safeAnswers}, generate a 4-step career roadmap.
  Include steps for: Foundation, Entry-Level, Mid-Career, and Mastery.
  
  Return ONLY a JSON object with this structure:
  {
    "title": "Main Career Goal",
    "steps": [
      { "phase": "Foundation", "milestone": "Degree/Certification", "skills": ["Skill A", "Skill B"] },
      ...
    ]
  }`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                milestone: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["phase", "milestone", "skills"]
            }
          }
        },
        required: ["title", "steps"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};
