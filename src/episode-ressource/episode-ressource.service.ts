import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EpisodeRessource } from 'src/entities/ressource.entity';
import { Like, Repository } from 'typeorm';
import { CreateEpisodeRessourceDto } from './dtos/createepisoderessource.dto';
import { Status } from 'src/entities/utils/status.enum';
import { UpdateEpisodeRessourceDto } from './dtos/UpdateEpisodeRessourceDto.dto';


@Injectable()
export class EpisodeRessourceService {
  constructor(
    @InjectRepository(EpisodeRessource)
    private readonly episodeRessourceRepository: Repository<EpisodeRessource>,
  ) {}
 /* async findAllWithEpisodes(): Promise<EpisodeRessource[]> {
    // Fetch all episode resources with their related episode data
    return this.episodeRessourceRepository.find({
      relations: ['episode'], // This will join the Episode table and include episode data
    });
  }*/

  async findAllWithEpisodeswithFilter(query?: string, status?: string): Promise<EpisodeRessource[]> {
  const where: any = {};

  // Filter by episode title if a query is provided
  if (query) {
    where['episode'] = { title: Like(`%${query}%`) };
  }

  // Filter by episode resource status if status is provided
  if (status) {
    where.status = status;
  }

  return this.episodeRessourceRepository.find({
    where,
    relations: ['episode'], // Include related episode data
    order: {
      episode: {
        publicReleaseDate: 'DESC', // Order by episode.publicReleaseDate descending
      },
    },
  });
}

  // Create a new EpisodeRessource
  async create(createEpisodeRessourceDto: CreateEpisodeRessourceDto): Promise<EpisodeRessource> {

    const { content, episodeId, status } = createEpisodeRessourceDto;

    // Check if the status is provided, else default to 'DRAFT'
    const validatedStatus = status || Status.DRAFT;

    // Create a new EpisodeRessource object
    const newEpisodeRessource = this.episodeRessourceRepository.create({
      content,
      episode: { id: episodeId }, // Assuming episodeId is a reference to the Episode entity
      status: validatedStatus,
    });

    // Save the new resource and return it
    return this.episodeRessourceRepository.save(newEpisodeRessource);
  }
 
  async findById(id: number): Promise<EpisodeRessource> {
    const episodeRessource = await this.episodeRessourceRepository.findOne({
      where: { id },
      relations: ['episode', 'episode.category'],
    });
  
    if (!episodeRessource) {
      throw new NotFoundException(`Episode resource with ID ${id} not found`);
    }
  
    return episodeRessource;
  }
  async update(id: number, updateDto: UpdateEpisodeRessourceDto): Promise<EpisodeRessource> {
    const episodeRessource = await this.episodeRessourceRepository.findOne({
      where: { id },
      relations: ['episode'],
    });
  
    if (!episodeRessource) {
      throw new NotFoundException(`Episode resource with ID ${id} not found`);
    }
  
    episodeRessource.content = updateDto.content;
  
    // ✅ Only update status if provided
    if (updateDto.status) {
      episodeRessource.status = updateDto.status;
    }
  
    return this.episodeRessourceRepository.save(episodeRessource);
  }
  async delete(id: number): Promise<void> {
    const episodeRessource = await this.episodeRessourceRepository.findOne({ where: { id } });

    if (!episodeRessource) {
      throw new NotFoundException(`Episode resource with ID ${id} not found`);
    }

    // Delete the resource
    await this.episodeRessourceRepository.delete(id);
  }
}
