import { Controller, Get, Param, Query, BadRequestException } from '@nestjs/common';
import { EpisodeService } from './episode.service';
import { Episode } from 'src/entities/episode.entity';

@Controller('public/episodes')
export class PublicEpisodeController {
  constructor(private readonly episodeService: EpisodeService) {}

  @Get()
  async getAllPublicEpisodes(
    @Query('query') query?: string,
    
    @Query('page') page: number = 1,  // Default to page 1
    @Query('limit') limit: number = 10 // Default to limit of 10
  ): Promise<{ episodes: Episode[], total: number }> {
    const pagination = await this.episodeService.findAllPublic(query, page, limit);
    return pagination;  // Return both episodes and total count
  }

  @Get(':slug')
  async getPublicEpisodeBySlug(@Param('slug') slug: string): Promise<{ episode: Episode; similar: Episode[] }> {
    const episode = await this.episodeService.findOnePublic(slug);
    if (!episode) throw new BadRequestException('Episode not found');
  
    const similar = await this.episodeService.findSimilarEpisodes(slug, episode.category.id);
    
    return { episode, similar };
  }
  
}
