import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dtos/createuser.dto';
import { encodePasswrod } from 'src/auth/bcrypt';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
      ) {}
   
      async findUserByEmail(email: string) {
        return  this.usersRepository.findOneBy({ email });
    }
    async createuser(user: CreateUserDto): Promise<User> {
        // Check if a user with the same email already exists
        const existingUser = await this.usersRepository.findOne({
          where: { email: user.email },
        });
    
        if (existingUser) {
          throw new Error('User with this email already exists');
        }
    
        // Encode the password using your encodePassword method
        const password = encodePasswrod(user.password);  // Assuming encodePassword is defined elsewhere
    
        // If no roles are provided, default to ['user']
        const roles = user.roles && user.roles.length > 0 ? user.roles : ['user'];
    
        // Create the new user
        const newUser = this.usersRepository.create({
          username: user.username,
          email: user.email,
          password,
          roles,  // Add the roles from the CreateUserDto or use the default
        });
    
        // Save the new user to the database
        await this.usersRepository.save(newUser);
    
        // Return the newly created user (excluding sensitive data like password if needed)
        return newUser;
      }
    async findUserById(id: number){
    return this.usersRepository.findOneBy({id});
    }

}
