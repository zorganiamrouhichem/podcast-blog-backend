import { BadRequestException, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { UploadEpisodeService } from './upload.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { File } from 'multer';  
import { AdminOnly } from 'src/auth/admin-only.decorator';


@AdminOnly()
@Controller('upload')
export class UploadEpisodeController {
    constructor(private readonly uploadService: UploadEpisodeService) {}

    @Post('episode')
    @UseInterceptors(FileInterceptor('file'))
    async uploadEpisode(@UploadedFile() file: File) {
        try {
            const uploadResult = await this.uploadService.uploadFile(file, 'temp/episodes');

            // Return the file URL and key directly in the response
            return {
                message: 'Episode uploaded successfully',
                fileKey: uploadResult.Key,   // Return the file key
                fileUrl: uploadResult.Location, // Return the file URL
            };
        } catch (error) {
            throw new BadRequestException('Episode upload failed: ' + error.message);
        }
    }

    @Post('cover')
    @UseInterceptors(FileInterceptor('image'))
    async uploadCover(@UploadedFile() file: File) {
        try {
            const uploadResult = await this.uploadService.uploadFile(file, 'temp/covers');

            // Return the file URL and key directly in the response
            return {
                message: 'Cover image uploaded successfully',
                fileKey: uploadResult.Key,   // Return the file key
                fileUrl: uploadResult.Location, // Return the file URL
            };
        } catch (error) {
            throw new BadRequestException('Cover upload failed: ' + error.message);
        }
    }
    
    
    @Post('article-image')
    @UseInterceptors(FileInterceptor('image'))
    async uploadArticleImage(@UploadedFile() file: File) {
        try {
            const uploadResult = await this.uploadService.uploadArticle(file, 'articleimages');

            // Return the file URL and key directly in the response
            return {
                message: 'Article image uploaded successfully',
                fileKey: uploadResult.Key,   // Return the file key
                fileUrl: uploadResult.Location, // Return the file URL
            };
        } catch (error) {
            throw new BadRequestException('Article upload failed: ' + error.message);
        }
    }
    @Get('list')
  async listImages() {
    try {
      const images = await this.uploadService.listImagesInFolder('articleimages'); // Example folder name
      return {
        message: 'Images listed successfully',
        images: images,
      };
    } catch (error) {
      return {
        message: 'Failed to list images',
        error: error.message,
      };
    }
  }
}
