import {
  BadGatewayException,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import type { z } from 'zod';
import {
  buildScanUserText,
  buildSuggestionsUserText,
  SCAN_SYSTEM_PROMPT,
  SUGGESTIONS_SYSTEM_PROMPT,
} from './ai.prompts.js';
import {
  RecipeSuggestionsSchema,
  ScanAnalysisSchema,
  type RecipeSuggestions,
  type ScanAnalysis,
} from './ai.schemas.js';
import {
  AiService,
  type AnalyzeScanInput,
  type SuggestRecipesInput,
} from './ai.service.js';

export class OpenAiService extends AiService {
  private readonly logger = new Logger(OpenAiService.name);
  private readonly client: OpenAI;

  constructor(
    apiKey: string,
    private readonly model: string,
  ) {
    super();
    this.client = new OpenAI({ apiKey });
  }

  analyzeScan(input: AnalyzeScanInput): Promise<ScanAnalysis> {
    return this.request(
      ScanAnalysisSchema,
      'scan_analysis',
      SCAN_SYSTEM_PROMPT,
      [
        {
          type: 'input_image',
          image_url: `data:${input.image.mediaType};base64,${input.image.data}`,
          detail: 'auto',
        },
        { type: 'input_text', text: buildScanUserText(input) },
      ],
    );
  }

  suggestRecipes(input: SuggestRecipesInput): Promise<RecipeSuggestions> {
    return this.request(
      RecipeSuggestionsSchema,
      'recipe_suggestions',
      SUGGESTIONS_SYSTEM_PROMPT,
      [{ type: 'input_text', text: buildSuggestionsUserText(input) }],
    );
  }

  private async request<T extends z.ZodType>(
    schema: T,
    schemaName: string,
    instructions: string,
    content: OpenAI.Responses.ResponseInputContent[],
  ): Promise<z.infer<T>> {
    let response;
    try {
      response = await this.client.responses.parse({
        model: this.model,
        max_output_tokens: 16000,
        // Фото пользователей не сохраняем на стороне OpenAI
        store: false,
        instructions,
        input: [{ role: 'user', content }],
        text: { format: zodTextFormat(schema, schemaName) },
      });
    } catch (error) {
      throw this.mapError(error);
    }

    const refused = response.output.some(
      (item) =>
        item.type === 'message' &&
        item.content.some((part) => part.type === 'refusal'),
    );
    if (refused || response.incomplete_details?.reason === 'content_filter') {
      this.logger.warn('OpenAI refused the request');
      throw new UnprocessableEntityException(
        'AI declined to process this request',
      );
    }
    if (response.status === 'incomplete') {
      throw new BadGatewayException('AI response was cut off');
    }
    if (!response.output_parsed) {
      throw new BadGatewayException('AI returned an invalid response');
    }

    this.logger.debug(
      `Tokens in/out: ${response.usage?.input_tokens}/${response.usage?.output_tokens}`,
    );
    return response.output_parsed as z.infer<T>;
  }

  private mapError(error: unknown): Error {
    if (error instanceof OpenAI.BadRequestError) {
      // Например, битое или слишком большое изображение
      return new UnprocessableEntityException(
        `AI rejected the request: ${error.message}`,
      );
    }
    if (error instanceof OpenAI.AuthenticationError) {
      this.logger.error('Invalid OPENAI_API_KEY');
      return new ServiceUnavailableException('AI is not configured');
    }
    if (error instanceof OpenAI.RateLimitError) {
      return new ServiceUnavailableException('AI is busy, try again later');
    }
    if (error instanceof OpenAI.APIError) {
      this.logger.error(`OpenAI API error ${error.status}: ${error.message}`);
      return new BadGatewayException('AI request failed');
    }
    // Ошибки валидации схемы и прочие — пробрасываем как есть
    return error instanceof Error ? error : new Error(String(error));
  }
}
