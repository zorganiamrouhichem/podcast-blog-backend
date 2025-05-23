import { Test, TestingModule } from '@nestjs/testing';
import { UploadEpisodeService } from './upload.service';

describe('UploadEpisodeService', () => {
  let service: UploadEpisodeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UploadEpisodeService],
    }).compile();

    service = module.get<UploadEpisodeService>(UploadEpisodeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
