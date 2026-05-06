import OpenAI from 'openai';
import { ParsedReceipt } from '../types.js';

const RECEIPT_SCHEMA = `{
  "merchant": "string or null",
  "date": "YYYY-MM-DD string or null",
  "items": [{ "name": "string", "amount": number }],
  "subtotal": number or null,
  "tax": number or null,
  "total": number or null
}`;

const SYSTEM_PROMPT = `You are a receipt parser. Given an image of a receipt, extract structured data and return ONLY valid JSON — no markdown, no explanation, no code fences.

Return this exact schema:
${RECEIPT_SCHEMA}

Rules:
- "items" are individually priced products/services ONLY. Do NOT include subtotals, taxes, discounts, or tips as items.
- Use null for any field you cannot confidently read.
- "date" must be in YYYY-MM-DD format, or null if unreadable.
- "amount" values must be numbers (not strings). Use the numeric value (e.g., 4.99 not "$4.99").
- Return ONLY the JSON object. No other text.`;

const STRICT_RETRY_PROMPT = `You previously returned invalid output. You MUST return ONLY a valid JSON object with no other text. No markdown code fences, no explanation.

Schema:
${RECEIPT_SCHEMA}

Return ONLY the JSON object.`;

function createClient(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function validateParsedReceipt(data: unknown): ParsedReceipt {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Response is not an object');
  }

  const obj = data as Record<string, unknown>;

  const items = Array.isArray(obj.items)
    ? obj.items
        .filter(
          (item: unknown) =>
            typeof item === 'object' &&
            item !== null &&
            'name' in item &&
            'amount' in item
        )
        .map((item: unknown) => {
          const i = item as Record<string, unknown>;
          return {
            name: String(i.name ?? ''),
            amount: Number(i.amount) || 0,
          };
        })
    : [];

  return {
    merchant:
      typeof obj.merchant === 'string' ? obj.merchant : null,
    date: typeof obj.date === 'string' ? obj.date : null,
    items,
    subtotal:
      typeof obj.subtotal === 'number' ? obj.subtotal : null,
    tax: typeof obj.tax === 'number' ? obj.tax : null,
    total: typeof obj.total === 'number' ? obj.total : null,
  };
}

function extractJson(text: string): unknown {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Strip markdown code fences if present
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      return JSON.parse(fenceMatch[1].trim());
    }
    // Try to find JSON object in the text
    const braceMatch = text.match(/\{[\s\S]*\}/);
    if (braceMatch) {
      return JSON.parse(braceMatch[0]);
    }
    throw new Error('No valid JSON found in response');
  }
}

async function callVisionApi(
  client: OpenAI,
  imageBase64: string,
  mimeType: string,
  systemPrompt: string
): Promise<string> {
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
          {
            type: 'text',
            text: 'Extract the structured data from this receipt image.',
          },
        ],
      },
    ],
    max_tokens: 1024,
    temperature: 0,
  });

  return response.choices[0]?.message?.content ?? '';
}

export async function parseReceipt(
  imageBuffer: Buffer,
  mimeType: string
): Promise<ParsedReceipt> {
  const client = createClient();
  const imageBase64 = imageBuffer.toString('base64');

  // First attempt
  const rawResponse = await callVisionApi(
    client,
    imageBase64,
    mimeType,
    SYSTEM_PROMPT
  );
  console.log('[LLM] Raw response:', rawResponse);

  try {
    const parsed = extractJson(rawResponse);
    return validateParsedReceipt(parsed);
  } catch (firstError) {
    console.log('[LLM] First parse failed, retrying with stricter prompt:', firstError);

    // Retry with stricter prompt
    const retryResponse = await callVisionApi(
      client,
      imageBase64,
      mimeType,
      STRICT_RETRY_PROMPT
    );
    console.log('[LLM] Retry response:', retryResponse);

    try {
      const parsed = extractJson(retryResponse);
      return validateParsedReceipt(parsed);
    } catch (retryError) {
      console.error('[LLM] Retry also failed:', retryError);
      throw new Error(
        `Failed to parse receipt after retry. First error: ${firstError}. Retry error: ${retryError}`
      );
    }
  }
}

// Exported for testing
export { validateParsedReceipt, extractJson };
