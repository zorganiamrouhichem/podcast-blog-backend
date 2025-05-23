import { Test, TestingModule } from '@nestjs/testing';
import { EventSectionController } from './event_section.controller';
import { EventSectionService } from './event_section.service';

describe('EventSectionController', () => {
  let controller: EventSectionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventSectionController],
      providers: [EventSectionService],
    }).compile();

    controller = module.get<EventSectionController>(EventSectionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
