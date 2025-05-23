import { Test, TestingModule } from '@nestjs/testing';
import { EpisodeRessourceService } from './episode-ressource.service';

describe('EpisodeRessourceService', () => {
  let service: EpisodeRessourceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EpisodeRessourceService],
    }).compile();

    service = module.get<EpisodeRessourceService>(EpisodeRessourceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
