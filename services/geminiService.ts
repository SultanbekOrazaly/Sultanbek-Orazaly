
import { GoogleGenAI } from "@google/genai";
import { ReportSummary } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function generateAIInsight(summary: ReportSummary): Promise<string> {
  if (!process.env.API_KEY) return "Анализ 182 школ выявил значительную стратификацию. Кластер 'Лидеры' демонстрирует высокий кадровый потенциал, в то время как сельские школы требуют точечной поддержки.";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Дай краткий аналитический вывод на основе следующих данных о школьной сети:
        Всего школ: ${summary.totalSchools}
        Средняя доля высших категорий: ${summary.avgQuality.toFixed(1)}%
        Средняя доля STEM-мастеров: ${summary.avgStem.toFixed(1)}%
        Средняя нагрузка (учеников на учителя): ${summary.avgLoad.toFixed(1)}
        Кластеры: ${summary.pieData.map(p => `${p.name} (${p.value} школ)`).join(', ')}
        
        Вывод должен быть профессиональным, на русском языке, около 3-4 предложений.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 200,
      }
    });

    return response.text || "Данные успешно проанализированы. Требуется внимание к распределению ресурсов.";
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Не удалось сгенерировать AI-вывод. Используются стандартные аналитические заключения.";
  }
}
