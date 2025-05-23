import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EpisodeRessource } from 'src/entities/ressource.entity';
import { EpisodeRessourceService } from './episode-ressource.service';
import { EpisodeRessourceController } from './episode-ressource.controller';


@Module({
  imports: [TypeOrmModule.forFeature([EpisodeRessource])], // Import the repository
  providers: [EpisodeRessourceService], // Register the service
  controllers: [EpisodeRessourceController], // Register the controller
})
export class EpisodeRessourceModule {}
