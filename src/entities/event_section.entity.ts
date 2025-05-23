import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Event } from './event.entity';

@Entity('event_section')
export class Event_Section {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  section_title: string;

  @Column('text')
  section_content: string;

  @Column({ default: 0 })
  position: number;

 
  @ManyToOne(() => Event, (event) => event.sections, {
    onDelete: 'CASCADE',
  })
  event: Event;
  
}
