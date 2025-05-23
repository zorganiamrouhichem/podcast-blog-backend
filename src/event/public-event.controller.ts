import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { EventService } from './event.service';

@Controller('public/events')
export class PublicEventController {
  constructor(private readonly eventService: EventService) {}
   

  
  @Get()
  async getPaginatedEvents(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('direction') direction: 'forward' | 'backward' = 'forward',
    @Query('search') search?: string,  // Make search optional
  ) {
    const pageNumber = parseInt(page) || 1;
    const pageSize = parseInt(limit) || 5;
  
    const result = await this.eventService.getPaginatedEvents(
      pageNumber, 
      pageSize, 
      direction, 
      search || ''  // Pass empty string if search is undefined
    );
    return result;
  }
 
  @Get('slug/:slug')
  async getEventBySlug(@Param('slug') slug: string) {
    const event = await this.eventService.findBySlug(slug);
    if (!event) {
      throw new NotFoundException(`Event with slug ${slug} not found`);
    }
    return event;
  }
  
}
