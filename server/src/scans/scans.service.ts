import {
  BadRequestException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import type { GeneratedRecipe, ScanAnalysis } from '../ai/ai.schemas.js';
import { AiService } from '../ai/ai.service.js';
import {
  Recipe,
  RecipeDifficulty,
  RecipeIngredient,
  RecipeSource,
  Scan,
  ScanIngredient,
  ScanStatus,
  User,
} from '../database/entities/index.js';
import {
  StorageService,
  type ImageMimeType,
} from '../storage/storage.service.js';
import type { CreateScanDto, MoreRecipesDto } from './scans.dto.js';

const LANGUAGE = 'Russian';

export type ScanResult = ScanAnalysis & { scanId: string | null };

@Injectable()
export class ScansService {
  constructor(
    private readonly ai: AiService,
    private readonly storage: StorageService,
    private readonly dataSource: DataSource,
  ) {}

  // userId = null — гостевой скан: только анализ, ничего не сохраняем
  async scan(dto: CreateScanDto, userId: string | null): Promise<ScanResult> {
    const image = Buffer.from(dto.image, 'base64');
    if (!matchesMediaType(image, dto.mediaType)) {
      throw new BadRequestException('File is not a valid image of this type');
    }

    const user = userId ? await this.findUser(userId) : null;
    const input = {
      image: { data: dto.image, mediaType: dto.mediaType },
      description: dto.description,
      preferences: user?.preferences,
      language: LANGUAGE,
    };

    if (!user) {
      return { scanId: null, ...(await this.ai.analyzeScan(input)) };
    }

    const scans = this.dataSource.getRepository(Scan);
    const imagePath = await this.storage.saveImage(
      'scans',
      image,
      dto.mediaType,
    );
    const scan = await scans.save(
      scans.create({
        userId: user.id,
        imagePath,
        description: dto.description || null,
        status: ScanStatus.Processing,
      }),
    );

    try {
      const analysis = await this.ai.analyzeScan(input);
      await this.dataSource.transaction(async (manager) => {
        await manager.save(
          analysis.ingredients.map((ingredient) =>
            manager.create(ScanIngredient, {
              scanId: scan.id,
              name: ingredient.name.slice(0, 120),
              quantity: toNumeric(ingredient.quantity),
              unit: ingredient.unit?.slice(0, 30) ?? null,
              confidence: ingredient.confidence,
            }),
          ),
        );
        await saveRecipes(manager, analysis.recipes, {
          userId: user.id,
          scanId: scan.id,
          source: RecipeSource.Scan,
        });
        await manager.save(
          manager.merge(Scan, scan, {
            status: ScanStatus.Completed,
            aiResponse: analysis,
          }),
        );
      });
      return { scanId: scan.id, ...analysis };
    } catch (error) {
      await scans.update(scan.id, {
        status: ScanStatus.Failed,
        error: error instanceof HttpException ? error.message : 'Scan failed',
      });
      throw error;
    }
  }

  async moreRecipes(
    dto: MoreRecipesDto,
    userId: string | null,
  ): Promise<{ recipes: GeneratedRecipe[] }> {
    const user = userId ? await this.findUser(userId) : null;
    const { recipes } = await this.ai.suggestRecipes({
      recentIngredients: dto.ingredients,
      recentRecipeTitles: dto.excludeTitles,
      favoriteRecipeTitles: [],
      preferences: user?.preferences,
      language: LANGUAGE,
    });
    if (user) {
      await this.dataSource.transaction((manager) =>
        saveRecipes(manager, recipes, {
          userId: user.id,
          scanId: null,
          source: RecipeSource.Suggestion,
        }),
      );
    }
    return { recipes };
  }

  private async findUser(id: string): Promise<User> {
    const user = await this.dataSource.getRepository(User).findOneBy({ id });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }
}

async function saveRecipes(
  manager: EntityManager,
  recipes: GeneratedRecipe[],
  owner: { userId: string; scanId: string | null; source: RecipeSource },
): Promise<void> {
  for (const generated of recipes) {
    const recipe = await manager.save(
      manager.create(Recipe, {
        ...owner,
        title: generated.title.slice(0, 200),
        description: generated.description,
        instructions: generated.instructions,
        prepTimeMinutes: toSmallInt(generated.prepTimeMinutes),
        cookTimeMinutes: toSmallInt(generated.cookTimeMinutes),
        servings: toSmallInt(generated.servings),
        difficulty: generated.difficulty as RecipeDifficulty,
        calories: generated.calories,
        cuisine: generated.cuisine?.slice(0, 60) ?? null,
        tags: generated.tags,
      }),
    );
    await manager.save(
      generated.ingredients.map((ingredient, position) =>
        manager.create(RecipeIngredient, {
          recipeId: recipe.id,
          position,
          name: ingredient.name.slice(0, 120),
          quantity: toNumeric(ingredient.quantity),
          unit: ingredient.unit?.slice(0, 30) ?? null,
          note: ingredient.note?.slice(0, 200) ?? null,
          isAvailable: ingredient.isAvailable,
        }),
      ),
    );
  }
}

// AI может вернуть что угодно — приводим числа к диапазонам колонок БД
function toSmallInt(value: number): number {
  return Math.min(Math.max(Math.round(value), 0), 32767);
}

function toNumeric(value: number | null): string | null {
  return value === null || value < 0 || value >= 1e8 ? null : value.toFixed(2);
}

// Проверяем сигнатуру файла: заявленный тип должен совпадать с содержимым
function matchesMediaType(data: Buffer, mediaType: ImageMimeType): boolean {
  switch (mediaType) {
    case 'image/jpeg':
      return data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case 'image/png':
      return data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    case 'image/webp':
      return (
        data.toString('ascii', 0, 4) === 'RIFF' &&
        data.toString('ascii', 8, 12) === 'WEBP'
      );
    default:
      return false;
  }
}
