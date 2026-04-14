import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class PostService {
  constructor(private readonly prismaService: PrismaService) {}
  async create(userId: any, createPostDto: any) {
    const { title, body } = createPostDto;
    const post = await this.prismaService.post.create({
      data: {
        title,
        body,
        userId
      }
    });
    // Logic to create a post associated with the userId
    return { data: post, message: "Post created successfully" };
  }
}
