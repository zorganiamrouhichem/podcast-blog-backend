import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Status } from './utils/status.enum';
import { Event_Section } from './event_section.entity'; // adjust import as needed

@Entity('event')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column('text')
  description: string;

  @Column({ type: 'date' })  
  date: Date;

  @Column()
  eventcoverUrl: string;

  @Column()
  eventcoverKey: string;


  @OneToMany(() => Event_Section, (section) => section.event, { cascade: true })
  sections: Event_Section[];

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.DRAFT,
  })
  status: Status;

}
