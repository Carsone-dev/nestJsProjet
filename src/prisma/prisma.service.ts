import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaClient } from "@prisma/client";
@Injectable()
export class PrismaService extends PrismaClient {
  constructor(configService: ConfigService) {
    super({
      // cast to any because PrismaClientOptions types can be strict across versions
      datasources: {
        db: {
          url: configService.get<string>("DATABASE_URL")
        }
      }
    } as any);
  }
}
