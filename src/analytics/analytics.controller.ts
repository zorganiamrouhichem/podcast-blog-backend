import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { UpdateAnalyticsDto } from './dto/update-analytics.dto';
import { AdminOnly } from 'src/auth/admin-only.decorator';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

    @Get('')
    @AdminOnly()
    async getPublishedAnalytics( @Query('query') query: string,) {
      return this.analyticsService.getPublishedEpisodesAnalytics(query);
    }
    @Get("totals")
@AdminOnly()
async getTotals() {
  return this.analyticsService.getTotalStats();
}

  @Post('play')
  async trackPlay(@Body('episodeId') episodeId: number) {
    return this.analyticsService.incrementPlayCount(episodeId);
  }

  @Post('stream')
  async trackStream(@Body('episodeId') episodeId: number) {
    return this.analyticsService.incrementStreamCount(episodeId);
  }

  @Post('complete')
async trackCompletion(@Body() body: { episodeId: string }) {
  const { episodeId } = body;
  await this.analyticsService.incrementCompletionCount(+episodeId);
  return { success: true };
}

 
}
