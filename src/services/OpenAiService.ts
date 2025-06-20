// src/services/OpenAiService.ts
interface CourierSummary {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}

interface CourierInfo {
  name: string;
  total_parcel: number;
  success_ratio: number;
}

interface OpenAiPayload {
  summary: CourierSummary;
  couriers: CourierInfo[];
}

export class OpenAiService {
  private static readonly API_BASE_URL = "https://openrouter.ai/api/v1";
  private static readonly MODEL = "deepseek/deepseek-chat";

  static async getRiskAssessmentSummary(courierData: OpenAiPayload): Promise<string> {
    const apiKey = process.env.OPENROUTER_DEEPSEEK_API_KEY;
    if (!apiKey) {
      console.error("OPENROUTER_DEEPSEEK_API_KEY is not set in environment variables.");
      throw new Error("AI service is not configured on the server.");
    }

    const { summary, couriers } = courierData;

    const prompt = `
      You are a risk analysis expert for an e-commerce business in Bangladesh that uses Cash on Delivery (COD).
      Analyze the following customer courier data and provide a short, one or two-sentence summary in simple Bengali.
      Your advice should help a manager decide whether this customer is safe for a new COD order or if some advance payment should be considered.
      
      Customer Data:
      - Total Parcels: ${summary.total_parcel}
      - Success Rate: ${summary.success_ratio.toFixed(1)}%
      - Successful Deliveries: ${summary.success_parcel}
      - Cancelled/Returned Deliveries: ${summary.cancelled_parcel}
      
      Courier Breakdown:
      ${couriers.map(c => `- ${c.name}: ${c.total_parcel} parcels with ${c.success_ratio.toFixed(1)}% success.`).join('\n')}

      Based on this data, provide your concise recommendation in Bengali. 
      For example, if the success rate is high, say "এই গ্রাহক খুবই নির্ভরযোগ্য, ক্যাশ অন ডেলিভারিতে অর্ডার করা যেতে পারে।" 
      If the rate is low, suggest "এই গ্রাহকের পূর্বের রেকর্ড ভালো নয়, অ্যাডভান্স পেমেন্ট নেওয়া উচিত।" 
      If they are a new customer with zero parcels, state that clearly like "এটি একটি নতুন গ্রাহক, তাই কোনো পূর্বের রেকর্ড নেই।"
    `;

    try {
      const response = await fetch(`${this.API_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': process.env.SITE_NAME || 'Next Fast Courier',
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages: [
            { role: 'system', content: 'You are a helpful assistant providing risk analysis for an e-commerce business in Bangladesh. Your responses must be in simple, clear Bengali.' },
            { role: 'user', content: prompt }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenAI API error:", errorText);
        throw new Error(`AI API request failed with status ${response.status}`);
      }

      const completion = await response.json();
      const content = completion.choices[0]?.message?.content?.trim();

      if (!content) {
        throw new Error("AI returned an empty summary.");
      }

      return content;

    } catch (error) {
      console.error("Error in getRiskAssessmentSummary:", error);
      throw new Error("Failed to get AI summary from the service.");
    }
  }
}
  