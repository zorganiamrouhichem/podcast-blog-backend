
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { Exclude } from 'class-transformer';


@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  email: string;

  
  
  @Exclude()
  @Column()
  password: string;

  @Column('simple-array') // Default is 'user' if no role is provided
  roles: string[];


}
