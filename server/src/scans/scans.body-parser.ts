import type { NestExpressApplication } from '@nestjs/platform-express';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';

// Фото приходит в JSON как base64 и не помещается в стандартный лимит 100 КБ.
// Увеличиваем лимит только для /scans. Обёртка нужна, чтобы Nest не принял этот парсер
// за глобальный и не отключил свой для остальных маршрутов.
export function useScansBodyParser(app: NestExpressApplication): void {
  const parser = express.json({ limit: '8mb' });
  app.use(
    '/scans',
    function scansBody(req: Request, res: Response, next: NextFunction) {
      parser(req, res, next);
    },
  );
}
