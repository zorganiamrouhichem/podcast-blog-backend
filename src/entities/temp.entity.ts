import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('temporary_files')
export class TemporaryFile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  fileKey: string; // Temporary file key (for storage in DigitalOcean Spaces)

  @Column()
  fileUrl: string; // Temporary file URL (for frontend access)

  @CreateDateColumn()
  createdAt: Date; // Creation time of the temporary file (for cleanup logic)
}
