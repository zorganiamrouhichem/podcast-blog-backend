import { Inject } from "@nestjs/common";
import { PassportSerializer } from "@nestjs/passport";
import { User } from "src/entities/user.entity";
import { UsersService } from "src/users/users.service";

export class SessionSerializer extends PassportSerializer{
    constructor(@Inject('user_service') private readonly userservice: UsersService){
        super()
    }
   serializeUser(user: User, done: Function) {
    
    done(null, user);
    
       
   }
   async deserializeUser(user: User, done: Function) {
    

    const userDb = await this.userservice.findUserById(user.id);
    if (!userDb) {
        return done(
          `Could not deserialize user: user with could not be found`,
          null,
        );
      }
  
      done(null, user);
       
   }
}