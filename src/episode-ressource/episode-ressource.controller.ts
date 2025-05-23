import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { EpisodeRessourceService } from './episode-ressource.service';
import { CreateEpisodeRessourceDto } from './dtos/createepisoderessource.dto';
import { Status } from 'src/entities/utils/status.enum';
import { EpisodeRessource } from 'src/entities/ressource.entity';
import { UpdateEpisodeRessourceDto } from './dtos/UpdateEpisodeRessourceDto.dto';
import { AdminOnly } from 'src/auth/admin-only.decorator';


@AdminOnly()
@Controller('episode-resource')
export class EpisodeRessourceController {
  constructor(private readonly episodeRessourceService: EpisodeRessourceService) {}

 
  @Get()
async getAllRessourcesWithEpisodeswithFilter(
  @Query('query') query: string, 
  @Query('status') status: string
): Promise<EpisodeRessource[]> {
  try {
    const episodeRessources = await this.episodeRessourceService.findAllWithEpisodeswithFilter(query, status);
    return episodeRessources;
  } catch (error) {
    throw new BadRequestException('Failed to fetch episode resources');
  }
}


  @Post('create')
  async create(
    @Body() createEpisodeRessourceDto: CreateEpisodeRessourceDto,
  ) {
    const newEpisodeRessource = await this.episodeRessourceService.create(createEpisodeRessourceDto);
    return {
      message: 'Episode resource created successfully',
      data: newEpisodeRessource,
    };
  }


  
  @Get(':id')
async getEpisodeRessourceById(@Param('id') id: number): Promise<EpisodeRessource> {
  try {
    const resource = await this.episodeRessourceService.findById(id);
    return resource;
  } catch (error) {
    throw new BadRequestException(`Could not fetch resource with ID ${id}`);
  }
}
@Patch('/update/:id')
async updateContent(
  @Param('id') id: number,
  @Body() updateDto: UpdateEpisodeRessourceDto
) {
  const updated = await this.episodeRessourceService.update(id, updateDto);
  return {
    message: 'Episode resource content updated successfully',
    data: updated,
  };
}

@Delete(':id')
  async deleteEpisodeRessource(@Param('id') id: number) {
    try {
      await this.episodeRessourceService.delete(id); // Call the delete service method
      return {
        message: 'Episode resource deleted successfully',
      };
    } catch (error) {
      throw new BadRequestException(`Could not delete resource with ID ${id}`);
    }
  }
}
