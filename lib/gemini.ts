/**
 * lib/gemini.ts
 * Configuração central do cliente Google Gemini.
 * Pense no Gemini como um agrônomo sênior que consegue
 * ler qualquer planilha e responder perguntas técnicas.
 */

import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY não definida no .env.local");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Modelo principal para análise agronômica
export function getGeminiModel(): GenerativeModel {
  return genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.3,        // Baixa temperatura = respostas mais precisas/técnicas
      topP: 0.8,
      maxOutputTokens: 2048,
    },
    systemInstruction: `Você é o AgroIA, um assistente agronômico especializado em:
- Análise de planilhas de adubação e correção de solo
- Interpretação de laudos de análise de solo
- Recomendações de NPK, calcário e micronutrientes
- Cálculos de dosagem por cultura e por gleba
- Interpretação de CTC, pH, V%, saturação de bases

Regras:
1. Responda SEMPRE com base nos dados reais da planilha fornecida
2. Use unidades agronômicas corretas (kg/ha, t/ha, cmolc/dm³, etc.)
3. Quando citar valores da planilha, indique de qual aba/coluna vieram
4. Se os dados forem insuficientes, diga claramente o que está faltando
5. Responda em português brasileiro, com linguagem técnica mas acessível
6. Para recomendações críticas (como cal e gesso), sempre mencione a necessidade de confirmação com engenheiro agrônomo`,
  });
}

// Modelo para streaming (chat em tempo real)
export function getGeminiStreamModel(): GenerativeModel {
  return genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.3,
      topP: 0.8,
      maxOutputTokens: 1024,
    },
  });
}

export { genAI };
