import { Module } from '@nestjs/common';
import { ArticleService } from './article.service';
import { ArticleController } from './article.controller';
import { Category } from 'src/entities/category.entity';
import { Article } from 'src/entities/Article.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PublicArticleController } from './public-article.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Category,Article])],
  controllers: [ArticleController,PublicArticleController],
  providers: [ArticleService],
})
export class ArticleModule {}
