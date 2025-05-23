import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Like, Repository } from 'typeorm';
import { CreateArticleDto } from './dto/create-article.dto';
import { Article } from 'src/entities/Article.entity';
import { Category } from 'src/entities/category.entity';
import { Status } from 'src/entities/utils/status.enum';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article)
    private articleRepo: Repository<Article>,

    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  async findAll(query?: string, status?: string, category?: string): Promise<Article[]> {
  const qb = this.articleRepo
    .createQueryBuilder('article')
    .leftJoinAndSelect('article.category', 'category');

  // Search by title
  if (query) {
    qb.andWhere('article.title LIKE :query', { query: `%${query}%` });
  }

  // Filter by status
  if (status) {
    qb.andWhere('article.status = :status', { status });
  }

  // Filter by category name
  if (category) {
    qb.andWhere('category.name = :category', { category });
  }

  // Add ordering by date DESC (newest first)
  qb.orderBy('article.date', 'DESC');

  return qb
    .select([
      'article.id',
      'article.title',
      'article.slug',
      'article.description',
      'article.date',
      'article.status',
      'category.name',
    ])
    .getMany();
}


  async create(createDto: CreateArticleDto): Promise<Article> {
    
    const category = await this.categoryRepo.findOneBy({ id: createDto.categoryId });
    if (!category) {
      throw new Error('Category not found');
    }

    const article = this.articleRepo.create({
      ...createDto,
      date: new Date(createDto.date),
      category,
    });

    return this.articleRepo.save(article);
  }
  async findById(id: number): Promise<Article | null> {
    return this.articleRepo.findOne({
      where: { id },
      relations: ['category'],
    });
  }

  async update(id: number, dto: CreateArticleDto): Promise<Article> {
    const article = await this.articleRepo.findOne({
      where: { id },
      relations: ['category'],
    });
  
    if (!article) {
      throw new Error('Article not found');
    }
  
    const category = await this.categoryRepo.findOneBy({ id: dto.categoryId });
    if (!category) {
      throw new Error('Category not found');
    }
  
    // Update article fields
    article.title = dto.title;
    article.slug = dto.slug;
    article.description = dto.description;
    article.date = new Date(dto.date);
    article.status = dto.status;
    article.content = dto.content;
    article.category = category;
  
    return this.articleRepo.save(article);
  }
 
  async delete(id: number): Promise<void> {
    const article = await this.articleRepo.findOneBy({ id });

    if (!article) {
      throw new Error('Article not found');
    }

    // Delete the article
    await this.articleRepo.delete({ id });
  }
 
  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    const qb = this.articleRepo
      .createQueryBuilder('article')
      .where('article.slug = :slug', { slug });
  
    if (excludeId) {
      qb.andWhere('article.id != :excludeId', { excludeId });
    }
  
    const existing = await qb.getOne();
    return !existing;
  }
  
  // Retourne seulement les articles, sans le total

  async findAllPublicArticles(
    query?: string,
    page: number = 1,
    limit: number = 10,
    category?: string
  ): Promise<{ articles: Article[]; total: number }> {
    const where: any = {
      status: Status.PUBLISHED,
    };
  
    // Filtrage par titre
    if (query) {
      where.title = ILike(`%${query}%`);
    }
  
    // Filtrage par catégorie (en relation)
    const qb = this.articleRepo
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .where(where);
  
    if (category) {
      qb.andWhere('category.name = :category', { category });
    }
  
    qb.orderBy('article.date', 'DESC') // Tri par date descendante
      .skip((page - 1) * limit)
      .take(limit);
  
    const [articles, total] = await qb.getManyAndCount();
  
    return { articles, total };
  }
  
  async findBySlug(slug: string): Promise<Article | null> {
    return this.articleRepo.findOne({
      where: { slug, status: Status.PUBLISHED },
      relations: ['category'],
    });
  }
  async findSimilarArticles(articleId: number, categoryName: string, limit = 3): Promise<Article[]> {
    return this.articleRepo
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .where('article.id != :articleId', { articleId })
      .andWhere('category.name = :categoryName', { categoryName })
      .andWhere('article.status = :status', { status: Status.PUBLISHED })
      .orderBy('article.date', 'DESC')
      .limit(limit)
      .getMany();
  }
  
  
}
