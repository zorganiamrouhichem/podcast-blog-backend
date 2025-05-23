import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { Category } from 'src/entities/category.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from 'src/entities/Article.entity';

@Module({
 imports: [TypeOrmModule.forFeature([Category,Article])],
  controllers: [CategoryController],
  providers: [CategoryService],
})
export class CategoryModule {}
