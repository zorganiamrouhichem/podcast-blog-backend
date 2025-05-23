import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ArticleService } from './article.service';
import { Article } from 'src/entities/Article.entity';
import { Status } from 'src/entities/utils/status.enum';

@Controller('public/articles')
export class PublicArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
async getPaginatedArticles(
  @Query('query') query?: string,
  @Query('category') category?: string,
  @Query('page') page = 1,
  @Query('limit') limit = 10,
): Promise<{ articles: Article[], total: number }> {
  return this.articleService.findAllPublicArticles(query, +page, +limit, category);
}


@Get(':slug')
async getArticleBySlug(@Param('slug') slug: string): Promise<{ article: Article; similar: Article[] }> {
  const article = await this.articleService.findBySlug(slug);

  if (!article) {
    throw new NotFoundException('Article not found');
  }

  const similar = await this.articleService.findSimilarArticles(article.id, article.category.name);

  return { article, similar };
}


  
}
