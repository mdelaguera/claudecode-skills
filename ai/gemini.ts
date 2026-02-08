import { GoogleGenerativeAI, type GenerateContentResult } from '@google/generative-ai'

const MODEL_FLASH = 'gemini-1.5-flash'
const MODEL_PRO = 'gemini-1.5-pro'
const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1000

let _client: GoogleGenerativeAI | null = null

function getClient(): GoogleGenerativeAI {
  if (!_client) {
    const key = process.env.GEMINI_API_KEY
    if (!key) throw new Error('GEMINI_API_KEY not set')
    _client = new GoogleGenerativeAI(key)
  }
  return _client
}

export interface GeminiOptions {
  model?: 'flash' | 'pro'
  temperature?: number
  maxOutputTokens?: number
  retries?: number
  /** If true, falls back to Pro model on Flash failure */
  fallbackToPro?: boolean
}

export interface GeminiResponse {
  text: string
  model: string
  promptTokens?: number
  completionTokens?: number
}

/**
 * Send a prompt to Gemini and get a text response.
 * Handles retries and model fallback automatically.
 */
export async function generateText(
  prompt: string,
  options: GeminiOptions = {}
): Promise<GeminiResponse> {
  const {
    model = 'flash',
    temperature = 0.3,
    maxOutputTokens = 4096,
    retries = MAX_RETRIES,
    fallbackToPro = true,
  } = options

  const modelId = model === 'pro' ? MODEL_PRO : MODEL_FLASH
  const client = getClient()

  // Try primary model
  const result = await callWithRetries(client, modelId, prompt, {
    temperature,
    maxOutputTokens,
    retries,
  })

  if (result) return result

  // Fallback to Pro if Flash failed
  if (fallbackToPro && model === 'flash') {
    const fallbackResult = await callWithRetries(client, MODEL_PRO, prompt, {
      temperature,
      maxOutputTokens,
      retries: 1,
    })
    if (fallbackResult) return fallbackResult
  }

  throw new Error(`Gemini API failed after ${retries} retries (model: ${modelId})`)
}

/**
 * Send a prompt expecting JSON back. Parses the response automatically.
 */
export async function generateJSON<T = Record<string, unknown>>(
  prompt: string,
  options: GeminiOptions = {}
): Promise<{ data: T; raw: GeminiResponse }> {
  const response = await generateText(prompt, options)

  // Extract JSON from response — Gemini sometimes wraps in ```json ... ```
  let jsonText = response.text.trim()
  const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) {
    jsonText = fenceMatch[1].trim()
  }

  try {
    const data = JSON.parse(jsonText) as T
    return { data, raw: response }
  } catch {
    throw new Error(
      `Failed to parse Gemini response as JSON. Model: ${response.model}. ` +
      `Response preview: ${jsonText.slice(0, 200)}`
    )
  }
}

async function callWithRetries(
  client: GoogleGenerativeAI,
  modelId: string,
  prompt: string,
  opts: { temperature: number; maxOutputTokens: number; retries: number }
): Promise<GeminiResponse | null> {
  for (let attempt = 1; attempt <= opts.retries; attempt++) {
    try {
      const model = client.getGenerativeModel({
        model: modelId,
        generationConfig: {
          temperature: opts.temperature,
          maxOutputTokens: opts.maxOutputTokens,
        },
      })

      const result: GenerateContentResult = await model.generateContent(prompt)
      const text = result.response.text()

      if (!text || text.trim().length === 0) {
        throw new Error('Empty response from Gemini')
      }

      return {
        text,
        model: modelId,
        promptTokens: result.response.usageMetadata?.promptTokenCount,
        completionTokens: result.response.usageMetadata?.candidatesTokenCount,
      }
    } catch (err) {
      if (attempt < opts.retries) {
        await sleep(RETRY_DELAY_MS * attempt)
        continue
      }
      // Last attempt failed — return null so caller can try fallback
      return null
    }
  }
  return null
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
