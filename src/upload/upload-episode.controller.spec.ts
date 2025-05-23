import { Test, TestingModule } from '@nestjs/testing';
import { UploadEpisodeController } from './upload.controller';

describe('UploadEpisodeController', () => {
  let controller: UploadEpisodeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadEpisodeController],
    }).compile();

    controller = module.get<UploadEpisodeController>(UploadEpisodeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
