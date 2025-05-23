// temp-cleanup.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { TemporaryFile } from 'src/entities/temp.entity';
import { ConfigService } from '@nestjs/config';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class TempCleanupService {
  private readonly logger = new Logger(TempCleanupService.name);
  private readonly s3: S3Client;

  constructor(
    @InjectRepository(TemporaryFile)
    private tempFileRepo: Repository<TemporaryFile>,
    private configService: ConfigService
  ) {
    const accessKeyId = this.configService.get<string>('DO_ACCESS_KEY');
    const secretAccessKey = this.configService.get<string>('DO_SECRET_KEY');

    if (!accessKeyId || !secretAccessKey) {
      throw new Error('Missing DigitalOcean Spaces credentials');
    }

    // Configure AWS SDK v3 S3 client for DigitalOcean Spaces
    this.s3 = new S3Client({
      region: 'nyc3', // Example region, change based on your Space region
      credentials: {
        accessKeyId, // Ensure the access key is defined
        secretAccessKey, // Ensure the secret key is defined
      },
      endpoint: 'https://nyc3.digitaloceanspaces.com', // Your Space endpoint
    });
  }

  @Cron('0 0 * * *') // At midnight daily
async handleCleanup() {
  const hoursOld = 24;
  const cutoff = new Date(Date.now() - hoursOld * 60 * 60 * 1000);

  this.logger.log(`🧹 Starting temp file cleanup at ${new Date().toISOString()}`);
  this.logger.log(`Looking for temp files older than ${hoursOld} hours (before ${cutoff.toISOString()})`);

  const oldFiles = await this.tempFileRepo.find({
    where: {
      createdAt: LessThan(cutoff),
    },
  });

  if (oldFiles.length === 0) {
    this.logger.log('No old temp files found.');
    return;
  }

  for (const file of oldFiles) {
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: this.configService.get<string>('DO_BUCKET_NAME'),
        Key: file.fileKey,
      });

      await this.s3.send(deleteCommand);
      await this.tempFileRepo.remove(file);

      this.logger.log(`✅ Deleted temp file: ${file.fileKey}`);
    } catch (err) {
      this.logger.error(`❌ Failed to delete file: ${file.fileKey}`, err);
    }
  }
}

}
