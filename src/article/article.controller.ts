import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { Article } from 'src/entities/Article.entity';

import { AdminOnly } from 'src/auth/admin-only.decorator';



@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  async getAllArticles(
  @Query('query') query: string,
  @Query('status') status: string,
  @Query('category') category: string // <- Add category query param
  ): Promise<Article[]> {
    return this.articleService.findAll(query, status, category);
  }

  @Post('create')
  async createArticle(@Body() dto: CreateArticleDto): Promise<Article> {
    return this.articleService.create(dto);
  }

  @Get(':id')
  async getArticleById(@Param('id') id: string): Promise<Article | null> {
    return this.articleService.findById(Number(id));
  }


  @Put('/article/update/:id') 
  async updateArticle(
    @Param('id') id: string,
    @Body() dto: CreateArticleDto
  ): Promise<Article> {
    return this.articleService.update(Number(id), dto);
  }


  

  @Delete('/article/delete/:id') // DELETE endpoint
  async deleteArticle(@Param('id') id: string): Promise<void> {
    return this.articleService.delete(Number(id)); // Call the service's delete method
  }
 
  

  @Get('/check-slug/:slug')
  async checkSlugAvailability(
    @Param('slug') slug: string,
    @Query('excludeId') excludeId?: string
  ): Promise<{ available: boolean }> {
    const id = excludeId ? Number(excludeId) : undefined;
    const available = await this.articleService.isSlugAvailable(slug, id);
    return { available };
  }





  }
