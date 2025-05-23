import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { EventService } from './event.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Controller('event')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Post('create')
  create(@Body() createEventDto: CreateEventDto) {
    return this.eventService.create(createEventDto);
  }
  

  @Get()
  findAll(@Query('query') query: string, 
  @Query('status') status: string) {
    return this.eventService.findAll(query,status);
  }
  @Get('check-slug/:slug')
async checkSlug(
  @Param('slug') slug: string,
  @Query('excludeId') excludeId?: number
): Promise<{ available: boolean }> {
  const available = await this.eventService.isSlugAvailable(slug, excludeId);
  return { available };
}

  // controller
 

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventService.findOne(+id);
  }

  @Patch('update/:id')
  update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto) {
    return this.eventService.update(+id, updateEventDto);
  }

  @Delete('delete/:id')
  remove(@Param('id') id: string) {
    return this.eventService.remove(+id);
  }
}
