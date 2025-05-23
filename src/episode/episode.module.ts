import { Module } from '@nestjs/common';
import { EpisodeService } from './episode.service';
import { EpisodeController } from './episode.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Episode } from 'src/entities/episode.entity';
import { EpisodeRessource } from 'src/entities/ressource.entity';
import { TemporaryFile } from 'src/entities/temp.entity';
import { UploadEpisodeService } from 'src/upload/upload.service';
import { PublicEpisodeController } from './PublicEpisode.controller';
import { Category } from 'src/entities/category.entity';


@Module({
  imports: [TypeOrmModule.forFeature([Episode,EpisodeRessource,TemporaryFile,Category])],
  providers: [EpisodeService,UploadEpisodeService],
  controllers: [EpisodeController,PublicEpisodeController],
})
export class EpisodeModule {}
