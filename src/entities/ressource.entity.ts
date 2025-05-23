import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Episode } from "./episode.entity";
import { Status } from "./utils/status.enum";

@Entity()
export class EpisodeRessource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  content: string;

  @OneToOne(() => Episode, episode => episode.content, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'episodeId' })
  episode: Episode;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.DRAFT, // Default status is 'draft'
  })
  status: Status;

  @Column()
  episodeId: number; // Foreign key to the Episode
}
