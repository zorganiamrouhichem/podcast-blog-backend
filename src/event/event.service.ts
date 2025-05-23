import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Event_Section } from 'src/entities/event_section.entity';
import { ILike, LessThan, LessThanOrEqual, Like, MoreThanOrEqual, Repository } from 'typeorm';
import { Event } from 'src/entities/event.entity';
import { TemporaryFile } from 'src/entities/temp.entity';
import { UploadEpisodeService } from 'src/upload/upload.service';
import { Status } from 'src/entities/utils/status.enum';

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
     @InjectRepository(TemporaryFile) private tempFileRepository: Repository<TemporaryFile>,
       private readonly uploadEpisodeService: UploadEpisodeService,
    @InjectRepository(Event_Section)
    private readonly sectionRepository: Repository<Event_Section>,
  ) {}
  async create(createEventDto: CreateEventDto): Promise<any> {
    try {
      const {
        title,
        slug,
        description,
        date,
        eventcoverKey,
        status,
        sections,
      } = createEventDto;
  
      // Step 1: Validate the temporary cover image
      const coverTempFile = await this.tempFileRepository.findOne({
        where: { fileKey: eventcoverKey },
      });
  
      if (!coverTempFile) {
        throw new NotFoundException('Temporary cover image not found');
      }
  
      // Step 2: Move the file to a permanent location
      const finalCoverKey = `covers/${Date.now()}-${coverTempFile.fileKey.split('/').pop()}`;
      const finalCoverUrl = await this.uploadEpisodeService.moveFile(coverTempFile.fileKey, finalCoverKey);
    
      // Step 3: Create the event entity
      const event = this.eventRepository.create({
        title,
        slug,
        description,
        date: new Date(date),
        eventcoverKey: finalCoverKey,
        eventcoverUrl: finalCoverUrl,
        status,
      });
  
      const savedEvent = await this.eventRepository.save(event);
  
      // Step 4: Remove the temporary file from DB
      await this.tempFileRepository.remove(coverTempFile);
  
      // Step 5: Create and save sections if any
      const createdSections = sections?.map((sectionData) =>
        this.sectionRepository.create({
          ...sectionData,
          event: savedEvent,
        })
      ) ?? [];
  
      if (createdSections.length > 0) {
        await this.sectionRepository.save(createdSections);
      }
  
      const cleanedSections = createdSections.map(({ event, ...rest }) => rest);
  
      // Step 6: Return the response
      return {
        id: savedEvent.id,
        title: savedEvent.title,
        slug: savedEvent.slug,
        description: savedEvent.description,
        date: savedEvent.date,
        eventcoverUrl: savedEvent.eventcoverUrl,
        eventcoverKey: savedEvent.eventcoverKey,
        status: savedEvent.status,
        sections: cleanedSections,
      };
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  }
  
  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    const existing = await this.eventRepository.findOne({ where: { slug } });
  
    // If no event with the slug exists, or it's the same event being updated
    return !existing || existing.id === excludeId;
  }
  

  

  async findAll(query?: string, status?: string): Promise<any[]> {
  const where: any = {};

  if (query) {
    where.title = ILike(`%${query}%`); // case-insensitive LIKE
  }

  if (status) {
    where.status = status;
  }

  const events = await this.eventRepository.find({
    where,
    order: {
      date: 'DESC', // 🔁 Sort by event date in ascending order
    },
    select: [
      'id',
      'title',
      'slug',
      'description',
      'date',
      'eventcoverUrl',
      'eventcoverKey',
      'status',
    ],
  });

  return events;
}

  

  async findOne(id: number): Promise<any> {
    const event = await this.eventRepository.findOne({
      where: { id },
      relations: ['sections'], // Load related sections
    });
  
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
  
    // Optional: remove circular ref or unwanted data
    const { sections, ...eventData } = event;
    const cleanedSections = sections.map(({ event, ...section }) => section);
  
    return {
      ...eventData,
      sections: cleanedSections,
    };
  }

  async update(id: number, updateEventDto: UpdateEventDto): Promise<Event> {
    const event = await this.eventRepository.findOne({
      where: { id },
      relations: ['sections'],
    });
  
    if (!event) {
      throw new NotFoundException('Event not found');
    }
  
    const {
      title,
      slug,
      description,
      date,
      status,
      eventcoverKey,
      eventcoverUrl,
      sections,
    } = updateEventDto;
  
    // Update basic fields
    if (title) event.title = title;
    if (slug) event.slug = slug;
    if (description) event.description = description;
    if (date) event.date = new Date(date);
    if (status) event.status = status;
  
    // Check if a new cover image was uploaded
    const isNewCover =
      eventcoverKey &&
      eventcoverKey !== event.eventcoverKey &&
      eventcoverKey.startsWith('temp/');
  
    if (isNewCover) {
      const coverTempFile = await this.tempFileRepository.findOne({
        where: { fileKey: eventcoverKey },
      });
  
      if (!coverTempFile) {
        throw new NotFoundException('Temporary cover image not found');
      }
  
      const fileName = coverTempFile.fileKey.split('/').pop();
      const newCoverKey = `covers/${Date.now()}-${fileName}`;
      const newCoverUrl = await this.uploadEpisodeService.moveFile(
        coverTempFile.fileKey,
        newCoverKey,
      );
  
      event.eventcoverKey = newCoverKey;
      event.eventcoverUrl = newCoverUrl;
  
      await this.tempFileRepository.remove(coverTempFile);
    } else {
      // Assign directly if it's not a new image but still provided
      if (eventcoverKey !== undefined) event.eventcoverKey = eventcoverKey;
      if (eventcoverUrl !== undefined) event.eventcoverUrl = eventcoverUrl;
    }
  
    // Update sections
    if (Array.isArray(sections)) {
      // Remove old sections
      await this.sectionRepository.delete({ event: { id: event.id } });
  
      // Create and save new ones
      const newSections = sections.map((section) =>
        this.sectionRepository.create({
          ...section,
          event,
        }),
      );
  
      await this.sectionRepository.save(newSections);
      event.sections = newSections;
    }
  
    return await this.eventRepository.save(event);
  }
  

  async remove(id: number): Promise<{ message: string }> {
    const event = await this.eventRepository.findOne({ where: { id } });
  
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
  
    await this.eventRepository.remove(event);
  
    return { message: `Event with ID ${id} has been successfully deleted` };
  }

  
  async getPaginatedEvents(page: number, limit: number, direction: 'forward' | 'backward', search: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
  
    const where: any = {
      status: Status.PUBLISHED,
    };
  
    // Handle search query if provided
    if (search) {
      where.title = Like(`%${search}%`); // Case-insensitive search using ILike (PostgreSQL)
      // If using MySQL, replace `ILIKE` with `LIKE`
    }
  
    // Filter based on direction
    if (direction === 'forward') {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      where.date = MoreThanOrEqual(tomorrow); // Future events only
    } else {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      where.date = LessThanOrEqual(yesterday); // Past events only
    }
  
    // Count total matching events (no pagination yet)
    const total = await this.eventRepository.count({ where });
    const pageCount = Math.ceil(total / limit);
  
    // ✅ Only reverse the paging logic for backward direction
    const actualPage = direction === 'backward' ? Math.max(pageCount - page + 1, 1) : page;
  
    const skip = (actualPage - 1) * limit;
  
    const [items] = await this.eventRepository.findAndCount({
      where,
      order: {
        date: direction === 'forward' ? 'ASC' : 'DESC', // Sort by date
        id: direction === 'forward' ? 'ASC' : 'DESC',   // Stable sort
      },
      take: limit,
      skip,
      select: [
        'id',
        'title',
        'slug',
        'description',
        'date',
        'eventcoverUrl',
        'eventcoverKey',
        'status',
      ],
    });
  
    // Reverse results visually for backward to show oldest to newest
    const events = direction === 'backward' ? items.reverse() : items;
  
    return {
      page,
      total,
      pageCount,
      events,
    };
  }
  
  async findBySlug(slug: string): Promise<any> {
    const event = await this.eventRepository.findOne({
      where: { slug },
      relations: ['sections'], // Load related sections if needed
    });

    if (!event) {
      return null; // Return null if the event doesn't exist
    }

    // Optional: remove circular ref or unwanted data
    const { sections, ...eventData } = event;
    const cleanedSections = sections.map(({ event, ...section }) => section);

    return {
      ...eventData,
      sections: cleanedSections,
    };
  }
  
  
}
