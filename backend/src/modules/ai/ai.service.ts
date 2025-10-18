import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ollama } from 'ollama';
import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { HfInference } from '@huggingface/inference';

export interface AIGenerateOptions {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AIResponse {
  content: string;
  provider: string;
}

@Injectable()
export class AIService {
  private provider: string;
  private ollama: Ollama;
  private groq: Groq;
  private gemini: GoogleGenerativeAI;
  private huggingface: HfInference;

  constructor(private configService: ConfigService) {
    this.provider = this.configService.get<string>('AI_PROVIDER', 'ollama');
    this.initializeProviders();
  }

  private initializeProviders() {
    // Inicializar Ollama (LOCAL - GRÁTIS)
    if (this.provider === 'ollama') {
      this.ollama = new Ollama({
        host: this.configService.get<string>('OLLAMA_BASE_URL', 'http://localhost:11434'),
      });
    }

    // Inicializar Groq (CLOUD - GRÁTIS)
    if (this.provider === 'groq') {
      const apiKey = this.configService.get<string>('GROQ_API_KEY');
      if (!apiKey) throw new Error('GROQ_API_KEY not found in environment');
      this.groq = new Groq({ apiKey });
    }

    // Inicializar Google Gemini (CLOUD - GRÁTIS com limites)
    if (this.provider === 'gemini') {
      const apiKey = this.configService.get<string>('GEMINI_API_KEY');
      if (!apiKey) throw new Error('GEMINI_API_KEY not found in environment');
      this.gemini = new GoogleGenerativeAI(apiKey);
    }

    // Inicializar Hugging Face (CLOUD - GRÁTIS)
    if (this.provider === 'huggingface') {
      const apiKey = this.configService.get<string>('HUGGINGFACE_API_KEY');
      if (!apiKey) throw new Error('HUGGINGFACE_API_KEY not found in environment');
      this.huggingface = new HfInference(apiKey);
    }
  }

  async generate(options: AIGenerateOptions): Promise<AIResponse> {
    switch (this.provider) {
      case 'ollama':
        return this.generateWithOllama(options);
      case 'groq':
        return this.generateWithGroq(options);
      case 'gemini':
        return this.generateWithGemini(options);
      case 'huggingface':
        return this.generateWithHuggingFace(options);
      default:
        throw new Error(`Unsupported AI provider: ${this.provider}`);
    }
  }

  // ========================================
  // OLLAMA (LOCAL - GRÁTIS)
  // ========================================
  private async generateWithOllama(options: AIGenerateOptions): Promise<AIResponse> {
    const model = this.configService.get<string>('OLLAMA_MODEL', 'llama3.2');
    
    const response = await this.ollama.generate({
      model,
      prompt: options.prompt,
      options: {
        temperature: options.temperature || 0.7,
        num_predict: options.maxTokens || 500,
      },
    });

    return {
      content: response.response,
      provider: 'ollama',
    };
  }

  // ========================================
  // GROQ (CLOUD - GRÁTIS)
  // ========================================
  private async generateWithGroq(options: AIGenerateOptions): Promise<AIResponse> {
    const model = this.configService.get<string>('GROQ_MODEL', 'llama-3.1-8b-instant');
    
    const completion = await this.groq.chat.completions.create({
      model,
      messages: [{ role: 'user', content: options.prompt }],
      temperature: options.temperature || 0.7,
      max_tokens: options.maxTokens || 500,
    });

    return {
      content: completion.choices[0]?.message?.content || '',
      provider: 'groq',
    };
  }

  // ========================================
  // GOOGLE GEMINI (CLOUD - GRÁTIS)
  // ========================================
  private async generateWithGemini(options: AIGenerateOptions): Promise<AIResponse> {
    const modelName = this.configService.get<string>('GEMINI_MODEL', 'gemini-1.5-flash');
    const model = this.gemini.getGenerativeModel({ model: modelName });

    const result = await model.generateContent(options.prompt);
    const response = await result.response;
    
    return {
      content: response.text(),
      provider: 'gemini',
    };
  }

  // ========================================
  // HUGGING FACE (CLOUD - GRÁTIS)
  // ========================================
  private async generateWithHuggingFace(options: AIGenerateOptions): Promise<AIResponse> {
    const model = this.configService.get<string>('HUGGINGFACE_MODEL');
    
    const response = await this.huggingface.textGeneration({
      model,
      inputs: options.prompt,
      parameters: {
        max_new_tokens: options.maxTokens || 500,
        temperature: options.temperature || 0.7,
      },
    });

    return {
      content: response.generated_text,
      provider: 'huggingface',
    };
  }

  // ========================================
  // MÉTODOS ESPECÍFICOS PARA ADFLOW
  // ========================================

  async generateAdTitle(description: string, category: string): Promise<string> {
    const prompt = `Gera um título atrativo e conciso para um anúncio de ${category}.
    
Descrição do produto: ${description}

Requisitos:
- Máximo 60 caracteres
- Inclui palavra-chave principal
- Tom persuasivo mas profissional
- Em português de Portugal

Responde APENAS com o título, sem explicações.`;

    const response = await this.generate({ prompt, maxTokens: 100, temperature: 0.8 });
    return response.content.trim().replace(/^["']|["']$/g, '');
  }

  async generateAdDescription(
    title: string,
    category: string,
    details: Record<string, any>,
  ): Promise<string> {
    const detailsStr = Object.entries(details)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    const prompt = `Gera uma descrição persuasiva para um anúncio.

Título: ${title}
Categoria: ${category}
Detalhes:
${detailsStr}

Requisitos:
- Entre 150-300 palavras
- Destacar benefícios principais
- Incluir call-to-action no final
- Tom profissional mas acolhedor
- Em português de Portugal
- Usar parágrafos curtos

Responde APENAS com a descrição, sem formatação extra.`;

    const response = await this.generate({ prompt, maxTokens: 500, temperature: 0.7 });
    return response.content.trim();
  }

  async optimizeForPlatform(
    content: string,
    platform: 'OLX' | 'CUSTOJUSTO' | 'FACEBOOK',
  ): Promise<string> {
    const platformGuidelines = {
      OLX: 'OLX: títulos diretos, foco em preço e estado',
      CUSTOJUSTO: 'CustoJusto: descrições detalhadas, especificações técnicas',
      FACEBOOK: 'Facebook: tom casual e amigável, emojis permitidos',
    };

    const prompt = `Adapta este conteúdo para publicação no ${platform}.

Conteúdo original:
${content}

Diretrizes ${platform}:
${platformGuidelines[platform]}

Mantém a essência mas adapta o tom e formato para esta plataforma.
Responde APENAS com o conteúdo otimizado.`;

    const response = await this.generate({ prompt, maxTokens: 400, temperature: 0.6 });
    return response.content.trim();
  }

  async suggestPrice(
    category: string,
    condition: string,
    features: string[],
  ): Promise<{ min: number; max: number; suggested: number }> {
    const prompt = `Com base no mercado português, sugere um preço para:

Categoria: ${category}
Estado: ${condition}
Características: ${features.join(', ')}

Responde em JSON com este formato exato:
{
  "min": número_mínimo,
  "max": número_máximo,
  "suggested": preço_sugerido
}

Responde APENAS com o JSON, sem texto adicional.`;

    const response = await this.generate({ prompt, maxTokens: 150, temperature: 0.3 });
    
    try {
      // Extrair JSON da resposta
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in response');
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      // Fallback se a IA não responder em JSON correto
      return { min: 0, max: 0, suggested: 0 };
    }
  }
}