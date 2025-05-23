import { Controller, Post, Request, UseGuards, Body, Get, Session, Inject, Res } from '@nestjs/common';
import { CreateUserDto } from 'src/users/dtos/createuser.dto';
import { AuthService } from './auth.service';
import { AuthenticateGuard, LocalGuard, RolesGuard } from './localGuard';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from 'src/users/users.service';
import { Roles } from 'src/auth/roles.decorator';
import {  plainToInstance } from 'class-transformer';
import { User } from 'src/entities/user.entity';
import { Response } from 'express';


@Controller('auth')
export class AuthController {
    constructor(private readonly authservice: AuthService, @Inject('user_service') private readonly userservice: UsersService){}


    
    @Post('register')
    

    
    async register(@Body() user: CreateUserDto,@Request() req){
     
      try {
        // Call the createuser method to create the user
        const userCreated = await this.userservice.createuser(user);
    

    
        // Return the created user
        return userCreated;
      } catch (error) {
        // Handle error (e.g., if email already exists)
        throw new Error(error.message || 'Error occurred while registering the user');
      }

    }


    @UseGuards(LocalGuard)
    @Post('login')
    async login(@Request() req){

    }


    @Get('userprofile')
    @Roles(['user'])
    @UseGuards(AuthenticateGuard, RolesGuard)
    getProfile(@Request() req) {
      const user = req.user; // Assume req.user contains the authenticated user
      return plainToInstance(User, user);  // Access user data if authenticated
    }


    @Get('adminprofile')
    @Roles(['admin'])
    @UseGuards(AuthenticateGuard, RolesGuard)
     getadminProfile(@Request() req) {
      const user = req.user; // Assume req.user contains the authenticated user
      return plainToInstance(User, user);  // Access user data if authenticated
    }


    @Get('status')
    @Roles(['admin','user'])
    @UseGuards(AuthenticateGuard, RolesGuard)
    bothhaveaccess(@Request() req) {
      return "bothhaveacces";  // Access user data if authenticated
      }


@Get('logout')
@UseGuards(AuthenticateGuard) // Optional: Ensures only logged-in users can call logout
logout(@Request() req, @Res() res: Response) {
  req.logout((err) => {
    if (err) {
      throw new Error('Logout failed: ' + err.message);
    }

    // Destroy the session
    req.session.destroy((err) => {
      if (err) {
        throw new Error('Session destruction failed: ' + err.message);
      }

      // Clear session cookie (optional but recommended)
      res.clearCookie('session_id'); // assuming default cookie name

      return res.status(200).json({ message: 'Logged out successfully' });
    });
  });
}

}
