import { Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from 'src/users/dtos/createuser.dto';
import { UsersService } from 'src/users/users.service';
import { comparePassword } from './bcrypt';

@Injectable()
export class AuthService {
    constructor(@Inject('user_service') private readonly userservice: UsersService) {
      }
      createUser(user: CreateUserDto){
        return this.userservice.createuser(user);
  
      }


    async validateUser(email : string, password : string){
      const user = await this.userservice.findUserByEmail(email);
      if (user ){
        const matched = comparePassword(password, user.password);
        if (matched){
          return user;

        } else{
          console.log("failed")
        }
      }
      

    }
}
