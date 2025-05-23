import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Category } from './category.entity'; // adjust path as needed
import { Status } from './utils/status.enum';

@Entity()
export class Article {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column('text')
  content: string;

  @Column('text')
  description: string;

  @Column({ type: 'date' })  
  date: Date;

   @Column({
      type: 'enum',
      enum: Status,
      default: Status.DRAFT, // Valeur par défaut
    })
    status: Status;
    @ManyToOne(() => Category, category => category.articles, {
      onDelete: 'CASCADE',
    })
    category: Category;
    
}
