import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Like, Not, Repository } from 'typeorm';
import { Episode } from 'src/entities/episode.entity';
import { CreateEpisodeDto } from './dtos/createepisode.dto';
import { Status } from 'src/entities/utils/status.enum';
import { UpdateEpisodeDto } from './dtos/UpdateEpisodeDto.dto';
import { EpisodeRessource } from 'src/entities/ressource.entity';
import { TemporaryFile } from 'src/entities/temp.entity';
import { UploadEpisodeService } from 'src/upload/upload.service';
import { Category } from 'src/entities/category.entity';

@Injectable()
export class EpisodeService {
  constructor(
    @InjectRepository(Episode) private episodeRepository: Repository<Episode>,
    @InjectRepository(TemporaryFile) private tempFileRepository: Repository<TemporaryFile>,
    @InjectRepository(Category) private categoryRepository: Repository<Category>,
    private readonly uploadEpisodeService: UploadEpisodeService,
    @InjectRepository(EpisodeRessource) private episodeRessourceRepository: Repository<EpisodeRessource>, // Inject the resource repository

  ) {}

  async findAll(
  query?: string,
  status?: string,
  category?: string,
  hasResource?: string,
): Promise<Episode[]> {
  const where: any = {};

  if (query) {
    where.title = Like(`%${query}%`);
  }

  if (status) {
    where.status = status;
  }

  if (category) {
    where.categoryId = Number(category);
  }

  const episodes = await this.episodeRepository.find({
    where,
    relations: ['content'],
    order: {
      publicReleaseDate: 'DESC', 
    },
  });

  if (hasResource === 'with') {
    return episodes.filter((ep) => !!ep.content);
  } else if (hasResource === 'without') {
    return episodes.filter((ep) => !ep.content);
  }

  return episodes;
}

  

  
  
  async findOne(id: number): Promise<Episode | null> {
    // Use relations to fetch the associated Ressource
    return await this.episodeRepository.findOne({
      where: { id },
      relations: ['content','category'],
    });
  }

  // Create Episode without Ressource
async create(createEpisodeDto: CreateEpisodeDto): Promise<Episode> {
  const category = await this.categoryRepository.findOne({
    where: { id: createEpisodeDto.categoryId },
  });

  if (!category) {
    throw new NotFoundException('Category not found');
  }

  const tempFile = await this.tempFileRepository.findOne({
    where: { fileKey: createEpisodeDto.fileKey },
  });

  if (!tempFile) {
    throw new NotFoundException('Temporary episode file not found');
  }

  const newFileKey = `episodes/${Date.now()}-${tempFile.fileKey.split('/').pop()}`;
  const newFileUrl = await this.uploadEpisodeService.moveFile(tempFile.fileKey, newFileKey);

  const coverTempFile = await this.tempFileRepository.findOne({
    where: { fileKey: createEpisodeDto.coverKey },
  });

  if (!coverTempFile) {
    throw new NotFoundException('Temporary cover image not found');
  }

  const newCoverKey = `covers/${Date.now()}-${coverTempFile.fileKey.split('/').pop()}`;
  const newCoverUrl = await this.uploadEpisodeService.moveFile(coverTempFile.fileKey, newCoverKey);

  const episode = new Episode();
  episode.title = createEpisodeDto.title;
  episode.slug = createEpisodeDto.slug;
  episode.description = createEpisodeDto.description;
  episode.publicReleaseDate = createEpisodeDto.publicReleaseDate;
  episode.fileUrl = newFileUrl;
  episode.fileKey = newFileKey;
  episode.coverUrl = newCoverUrl;
  episode.coverKey = newCoverKey;
  episode.status = createEpisodeDto.status || Status.DRAFT;
  episode.publishedAt = episode.status === Status.PUBLISHED ? new Date() : null;
  episode.category = category;

  await this.tempFileRepository.remove(tempFile);
  await this.tempFileRepository.remove(coverTempFile);

  return await this.episodeRepository.save(episode);
}

async update(id: number, updateEpisodeDto: UpdateEpisodeDto): Promise<Episode> {
  const episode = await this.episodeRepository.findOne({ where: { id } });

  if (!episode) {
    throw new NotFoundException('Episode not found');
  }

  const {
    title,
    slug,
    description,
    status,
    publicReleaseDate,
    coverKey,
    coverUrl,
    categoryId,
  } = updateEpisodeDto;

  // No more slug check
  if (slug) episode.slug = slug;
  if (title) episode.title = title;
  if (description) episode.description = description;

  if (status) {
    episode.status = status;
    episode.publishedAt = status === Status.PUBLISHED ? new Date() : null;
  }

  if (publicReleaseDate) {
    episode.publicReleaseDate = publicReleaseDate;
  }

  if (categoryId !== undefined) {
    const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    episode.category = category;
  }

  const isNewCover = coverKey && coverKey !== episode.coverKey && coverKey.startsWith('temp/');
  if (isNewCover) {
    const coverTempFile = await this.tempFileRepository.findOne({
      where: { fileKey: coverKey },
    });

    if (!coverTempFile) {
      throw new NotFoundException('Temporary cover image not found');
    }

    const fileName = coverTempFile.fileKey.split('/').pop();
    const newCoverKey = `covers/${Date.now()}-${fileName}`;
    const newCoverUrl = await this.uploadEpisodeService.moveFile(coverTempFile.fileKey, newCoverKey);

    episode.coverKey = newCoverKey;
    episode.coverUrl = newCoverUrl;

    await this.tempFileRepository.remove(coverTempFile);
  } else {
    if (coverKey !== undefined) episode.coverKey = coverKey;
    if (coverUrl !== undefined) episode.coverUrl = coverUrl;
  }

  return await this.episodeRepository.save(episode);
}




async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
  const existing = await this.episodeRepository.findOne({ where: { slug } });

  // If no event with the slug exists, or it's the same event being updated
  return !existing || existing.id === excludeId;
}
  
  
  async delete(id: number): Promise<boolean> {
    // Find the episode
    const episode = await this.episodeRepository.findOne({
      where: { id },
      relations: ['content'], // Ensure to load the related resource
    });

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    // Delete the related resource (EpisodeRessource)
    if (episode.content) {
      await this.episodeRessourceRepository.remove(episode.content); // Delete the associated EpisodeRessource
    }

    // Delete the episode itself
    await this.episodeRepository.remove(episode);
    return true; // Return true to indicate that the episode and related resource were successfully deleted
  }
  async findAllPublic(query?: string, page: number = 1, limit: number = 6): Promise<{ episodes: Episode[], total: number }> {
    const where: any = {
      status: Status.PUBLISHED, // Only show published episodes
    };
  
    // Optionally filter by title or other query fields
    if (query) {
      where.title = ILike(`%${query}%`);
    }
  
    // Use findAndCount to get both the episodes and the total count
    const [episodes, total] = await this.episodeRepository.findAndCount({
      where,
      order: { publicReleaseDate: 'DESC' }, // Order by public release date
      take: limit, // Limit the number of results per page
      skip: (page - 1) * limit, // Skip based on page
    });
  
    // Return the episodes and total count
    return {
      episodes,
      total, // Return the total count of episodes for pagination purposes
    };
  }
  
  async findOnePublic(slug: string): Promise<Episode | null> {
    return this.episodeRepository.findOne({
      where: {
        slug,
        status: Status.PUBLISHED,
      },
      relations: ['content','category'], // include related content if needed
    });
  }
  
  async findSimilarEpisodes(slug: string, categoryId: number, limit = 3): Promise<Episode[]> {
    return this.episodeRepository.find({
      where: {
        slug: Not(slug),
        category: { id: categoryId },
        status: Status.PUBLISHED,
      },
      order: { publicReleaseDate: 'DESC' },
      take: limit,
      relations: ['category'],
    });
  }
  
}