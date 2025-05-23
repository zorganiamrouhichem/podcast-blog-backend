import { Test, TestingModule } from '@nestjs/testing';
import { EpisodeRessourceController } from './episode-ressource.controller';
import { EpisodeRessourceService } from './episode-ressource.service';

describe('EpisodeRessourceController', () => {
  let controller: EpisodeRessourceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EpisodeRessourceController],
      providers: [EpisodeRessourceService],
    }).compile();

    controller = module.get<EpisodeRessourceController>(EpisodeRessourceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
