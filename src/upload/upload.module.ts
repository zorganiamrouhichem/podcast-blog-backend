import { Module } from '@nestjs/common';
import { TempCleanupService } from './TempCleanupService';
import { TemporaryFile } from 'src/entities/temp.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([TemporaryFile])],
  providers: [TempCleanupService],
})
export class UploadModule {}