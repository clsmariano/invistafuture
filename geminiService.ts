import { GoogleGenAI, Type } from "@google/genai";
import { Asset, GeminiAnalysisResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePortfolio = async (assets: Asset[]): Promise<GeminiAnalysisResponse> => {
  const portfolioSummary = assets.map(a => ({
    symbol: a.symbol,
    category: a.category,
    totalValue: a.quantity * a.currentPrice,
    profit: (a.currentPrice - a.averagePrice) * a.quantity
  }));

  const prompt = `
    Atue como um consultor financeiro sênior brasileiro especializado na B3 e mercados globais.
    Analise a seguinte carteira de investimentos:
    ${JSON.stringify(portfolioSummary)}

    Forneça uma análise estruturada em JSON seguindo este esquema:
    - summary: Um resumo geral da saúde da carteira (máx 2 frases).
    - rebalancingSuggestions: Lista de 3 sugestões táticas de rebalanceamento ou proteção.
    - dividendOutlook: Perspectiva sobre geração de renda passiva desta carteira.
    - riskAssessment: Avaliação de risco (Baixo, Médio, Alto) com justificativa breve.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            rebalancingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            dividendOutlook: { type: Type.STRING },
            riskAssessment: { type: Type.STRING },
          },
          required: ["summary", "rebalancingSuggestions", "dividendOutlook", "riskAssessment"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Sem resposta do Gemini");
    
    return JSON.parse(text) as GeminiAnalysisResponse;

  } catch (error) {
    console.error("Erro na análise IA:", error);
    return {
      summary: "Não foi possível gerar a análise no momento.",
      rebalancingSuggestions: ["Verifique sua conexão", "Tente novamente mais tarde"],
      dividendOutlook: "Indisponível",
      riskAssessment: "Indisponível"
    };
  }
};
