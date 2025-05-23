import { Controller, Post, Body, Get, BadRequestException, Param, Patch, Query, Delete, UseGuards } from '@nestjs/common';
import { EpisodeService } from './episode.service';
import { CreateEpisodeDto } from './dtos/createepisode.dto';
import { Episode } from 'src/entities/episode.entity';
import { UpdateEpisodeDto } from './dtos/UpdateEpisodeDto.dto';
import { AdminOnly } from 'src/auth/admin-only.decorator';

@AdminOnly()
@Controller('episodes')
export class EpisodeController {
  constructor(
    private readonly episodeService: EpisodeService,
  ) {}

  
  @Get()
async getAllEpisodes(
  @Query('query') query: string,
  @Query('status') status: string,
  @Query('category') category: string,
  @Query('hasResource') hasResource: string, // ← nouveau paramètre
): Promise<Episode[]> {
  return await this.episodeService.findAll(query, status, category, hasResource);
}


  // Endpoint to create an Episode
  @Post('create')
  async create(@Body() createEpisodeDto: CreateEpisodeDto): Promise<Episode> {
    return this.episodeService.create(createEpisodeDto);
  }

  @Get('check-slug')
  async checkSlugAvailability(
    @Query('slug') slug: string,
    @Query('excludeId') excludeId?: number,
  ) {
    if (!slug) {
      return { available: false, error: 'Slug is required' };
    }

    return this.episodeService.isSlugAvailable(slug, excludeId ? Number(excludeId) : undefined);
  }


  @Get('episode/:id')
  async getEpisodeById(@Param('id') id: number): Promise<Episode> {
    const episode = await this.episodeService.findOne(id);  // Fetching the episode by ID

    if (!episode) {
      throw new BadRequestException('Episode not found');
    }

    return episode;  // Return the episode details
  }
 
  @Patch('episode/:id')
  async updateEpisode(
    @Param('id') id: number,
    @Body() updateEpisodeDto: UpdateEpisodeDto
  ): Promise<Episode> {
    const episode = await this.episodeService.update(id, updateEpisodeDto);

    if (!episode) {
      throw new BadRequestException('Episode not found');
    }

    return episode;
  }

  @Delete('episode/:id')
  async deleteEpisode(@Param('id') id: number): Promise<void> {
    const deleted = await this.episodeService.delete(id);

    if (!deleted) {
      throw new BadRequestException('Episode not found');
    }

    return; // Return nothing (void) as the episode has been deleted
  }
}
