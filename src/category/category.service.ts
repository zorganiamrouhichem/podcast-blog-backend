import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/entities/category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      relations: ['articles'], // if you want to include related articles
    });
  }

  async findOneById(id: number): Promise<Category | null> {
    return this.categoryRepository.findOne({
      where: { id },
      relations: ['articles'], // if needed
    });
  }
  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new Error(`Category with ID ${id} not found`);
    }
  
    const updated = this.categoryRepository.merge(category, updateCategoryDto);
    return this.categoryRepository.save(updated);
  }
  
  async remove(id: number): Promise<{ message: string }> {
    const result = await this.categoryRepository.delete(id);
  
    if (result.affected === 0) {
      throw new Error(`Category with ID ${id} not found or already deleted`);
    }
  
    return { message: `Category with ID ${id} deleted successfully` };
  }
  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    const qb = this.categoryRepository
      .createQueryBuilder('category')
      .where('category.slug = :slug', { slug });
  
    if (excludeId) {
      qb.andWhere('category.id != :excludeId', { excludeId });
    }
  
    const existing = await qb.getOne();
    return !existing;
  }
}
