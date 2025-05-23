import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { UpdateAnalyticsDto } from './dto/update-analytics.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Episode } from 'src/entities/episode.entity';
import { ILike, Repository } from 'typeorm';
import { Status } from 'src/entities/utils/status.enum';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Episode)
    private readonly episodeRepo: Repository<Episode>,
  ) {}

  async getPublishedEpisodesAnalytics(query?: string) {
    const where: any = {
      status: Status.PUBLISHED,
    };
  
    if (query) {
      where.title = ILike(`%${query}%`); // Case-insensitive LIKE
    }
  
    const publishedEpisodes = await this.episodeRepo.find({
      where,
      select: ['id', 'title', 'coverUrl', 'plays', 'publishedAt',  'streams', 'completions'],
    });
  
    return publishedEpisodes;
  }
  

  async incrementPlayCount(episodeId: number) {
    const episode = await this.episodeRepo.findOne({ where: { id: episodeId } });
    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    episode.plays += 1;
    await this.episodeRepo.save(episode);

    return { success: true, played: episode.plays };
  }

  async incrementStreamCount(episodeId: number) {
    const episode = await this.episodeRepo.findOne({ where: { id: episodeId } });
    if (!episode) {
      throw new NotFoundException('Episode not found');
    }
  
    if (!episode.streams) {
      episode.streams = 0;
    }
  
    episode.streams += 1;
    await this.episodeRepo.save(episode);
  
    return { success: true, streams: episode.streams };
  }
  async incrementCompletionCount(episodeId: number) {
    await this.episodeRepo.increment({ id: episodeId }, 'completions', 1);
  }

  async getTotalStats() {
    const [episodeCount, playsSum, streamsSum, completionsSum] = await Promise.all([
      // Get the total count of episodes with status "PUBLISHED"
      this.episodeRepo.count({ where: { status: Status.PUBLISHED } }),
  
      // Get the total sum of plays for all "PUBLISHED" episodes
      this.episodeRepo
        .createQueryBuilder("episode")
        .select("SUM(episode.plays)", "sum")
        .where("episode.status = :status", { status: Status.PUBLISHED })
        .getRawOne(),
  
      // Get the total sum of streams for all "PUBLISHED" episodes
      this.episodeRepo
        .createQueryBuilder("episode")
        .select("SUM(episode.streams)", "sum")
        .where("episode.status = :status", { status: Status.PUBLISHED })
        .getRawOne(),
  
      // Get the total sum of completions for all "PUBLISHED" episodes
      this.episodeRepo
        .createQueryBuilder("episode")
        .select("SUM(episode.completions)", "sum")
        .where("episode.status = :status", { status: Status.PUBLISHED })
        .getRawOne(),
    ]);
  
    return {
      totalEpisodes: episodeCount,
      totalPlays: parseInt(playsSum.sum) || 0,
      totalStreams: parseInt(streamsSum.sum) || 0,
      totalCompletions: parseInt(completionsSum.sum) || 0,
    };
  }
  

  
}
