import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { PostService } from "./post.service";
import { AuthGuard } from "@nestjs/passport";
import { CreatePostDto } from "./dto/createPostDto";
import type { Request } from 'express';

@Controller("post")
export class PostController {
  constructor(private readonly postService: PostService) {}
  @UseGuards(AuthGuard("Jwt"))
  @Post("posts")
  create(@Body() createPostDto: CreatePostDto, @Req() request: Request) {
    const userId = (request.user as any).userId;
    return this.postService.create(userId, createPostDto);
  }
}
