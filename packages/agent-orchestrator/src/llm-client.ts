/**
 * LLMClient - Cliente genérico para comunicação com provedores de LLM.
 *
 * Usa fetch nativo (Node 18+) para evitar dependências adicionais de SDK.
 * Suporta Anthropic Messages API por padrão, configurável via variáveis de ambiente.
 *
 * Variáveis de ambiente suportadas:
 *   - ANTHROPIC_API_KEY (ou OPENAI_API_KEY como fallback)
 *   - ANTHROPIC_BASE_URL (default: https://api.anthropic.com)
 *   - LLM_MODEL (default: claude-3-5-sonnet-20241022)
 */

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMClientOptions {
  apiKey?: string;
  baseURL?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  provider?: "anthropic" | "openai";
}

export interface ILLMClient {
  /**
   * Envia mensagens para o LLM e retorna o texto da resposta.
   */
  chat(messages: LLMMessage[]): Promise<string>;
}

/**
 * Cliente para a Anthropic Messages API.
 */
export class AnthropicLLMClient implements ILLMClient {
  private readonly apiKey: string;
  private readonly baseURL: string;
  private readonly model: string;
  private readonly temperature: number;
  private readonly maxTokens: number;

  constructor(opts: LLMClientOptions = {}) {
    this.apiKey =
      opts.apiKey ??
      process.env.ANTHROPIC_API_KEY ??
      process.env.ANTHROPIC_AUTH_TOKEN ??
      "";
    this.baseURL = opts.baseURL ?? process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com";
    this.model = opts.model ?? process.env.LLM_MODEL ?? "claude-3-5-sonnet-20241022";
    this.temperature = opts.temperature ?? Number(process.env.LLM_TEMPERATURE ?? 0.3);
    this.maxTokens = opts.maxTokens ?? Number(process.env.LLM_MAX_TOKENS ?? 1000);
  }

  async chat(messages: LLMMessage[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY não configurada. Defina a variável de ambiente para usar o LLMIntentParser."
      );
    }

    // Separa mensagens de system (Anthropic aceita como parâmetro separado)
    const systemMessages = messages.filter((m) => m.role === "system");
    const chatMessages = messages.filter((m) => m.role !== "system");

    const system = systemMessages.map((m) => m.content).join("\n");

    const response = await fetch(`${this.baseURL}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        system,
        messages: chatMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`LLM API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const text = (data as { content?: Array<{ text?: string }> }).content?.[0]?.text ?? "";
    return text;
  }
}

/**
 * Cliente genérico para provedores compatíveis com OpenAI Chat Completions API.
 */
export class OpenAILLMClient implements ILLMClient {
  private readonly apiKey: string;
  private readonly baseURL: string;
  private readonly model: string;
  private readonly temperature: number;
  private readonly maxTokens: number;

  constructor(opts: LLMClientOptions = {}) {
    this.apiKey =
      opts.apiKey ??
      process.env.OPENAI_API_KEY ??
      process.env.ANTHROPIC_API_KEY ??
      "";
    this.baseURL = opts.baseURL ?? process.env.OPENAI_BASE_URL ?? "https://api.openai.com";
    this.model = opts.model ?? process.env.LLM_MODEL ?? "gpt-4o-mini";
    this.temperature = opts.temperature ?? Number(process.env.LLM_TEMPERATURE ?? 0.3);
    this.maxTokens = opts.maxTokens ?? Number(process.env.LLM_MAX_TOKENS ?? 1000);
  }

  async chat(messages: LLMMessage[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error(
        "OPENAI_API_KEY não configurada. Defina a variável de ambiente para usar o LLMIntentParser."
      );
    }

    const response = await fetch(`${this.baseURL}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`LLM API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const text = (data as { choices?: Array<{ message?: { content?: string } }> }).choices?.[0]?.message?.content ?? "";
    return text;
  }
}

/**
 * Factory para criar o cliente LLM com base no provedor ou variáveis de ambiente.
 */
export function createLLMClient(opts: LLMClientOptions = {}): ILLMClient {
  const provider = opts.provider ?? process.env.LLM_PROVIDER ?? "anthropic";
  if (provider === "openai") {
    return new OpenAILLMClient(opts);
  }
  return new AnthropicLLMClient(opts);
}
