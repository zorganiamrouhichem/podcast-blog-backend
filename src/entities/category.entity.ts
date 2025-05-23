import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Article } from './Article.entity';
import { Episode } from './episode.entity';

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;


  @Column('text')
  description: string;

  @OneToMany(() => Article, article => article.category)
  articles: Article[];
  @OneToMany(() => Episode, episode => episode.category)
  episodes: Episode[];
}
