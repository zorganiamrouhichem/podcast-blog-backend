import { Test, TestingModule } from '@nestjs/testing';
import { EventSectionService } from './event_section.service';

describe('EventSectionService', () => {
  let service: EventSectionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventSectionService],
    }).compile();

    service = module.get<EventSectionService>(EventSectionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
