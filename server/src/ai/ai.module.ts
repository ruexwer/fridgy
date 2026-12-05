import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service.js';
import { ClaudeAiService } from './claude-ai.service.js';
import { MockAiService } from './mock-ai.service.js';
import { OpenAiService } from './openai-ai.service.js';

@Module({
  providers: [
    {
      provide: AiService,
      inject: [ConfigService],
      useFactory: (config: ConfigService): AiService => {
        const logger = new Logger('AiModule');
        const openAiKey = config.get<string>('OPENAI_API_KEY');
        if (openAiKey) {
          const model = config.get<string>('OPENAI_MODEL', 'gpt-5.4-mini');
          logger.log(`Using OpenAI (${model})`);
          return new OpenAiService(openAiKey, model);
        }
        const apiKey = config.get<string>('ANTHROPIC_API_KEY');
        if (!apiKey) {
          logger.warn(
            'No AI API key is set, using MockAiService with sample data',
          );
          return new MockAiService();
        }
        const model = config.get<string>('AI_MODEL', 'claude-opus-5-5');
        logger.log(`Using Claude (${model})`);
        return new ClaudeAiService(apiKey, model);
      },
    },
  ],
  exports: [AiService],
})
export class AiModule {}
