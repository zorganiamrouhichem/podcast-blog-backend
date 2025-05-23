import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { EpisodeRessource } from './ressource.entity';
import { Status } from './utils/status.enum';
import { Category } from './category.entity';

@Entity()
export class Episode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ unique: true })
slug: string;


  @Column('text')
  description: string;

  @Column()
  fileUrl: string;

  @Column()
  fileKey: string;

  @Column()
  coverUrl: string;

  @Column()
  coverKey: string;

  @Column({ default: 0 })
  plays: number;

  @Column({ default: 0 })
  streams: number;

  @Column({ default: 0 })
  completions: number;

  @Column({ type: 'date' })
  publicReleaseDate: Date;

  @Column({ type: 'date', nullable: true })
  publishedAt: Date | null;

  @OneToOne(() => EpisodeRessource, ressource => ressource.episode, {
    cascade: ['remove'],
  })
  content: EpisodeRessource;
  @ManyToOne(() => Category, category => category.episodes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ nullable: true })
  categoryId: number;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.DRAFT, // Default status is 'draft'
  })
  status: Status;

  
}
