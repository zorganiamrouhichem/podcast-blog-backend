import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Request } from "express";
import { Reflector } from '@nestjs/core';
import { Roles } from "src/auth/roles.decorator";



@Injectable()
export class LocalGuard extends AuthGuard('local'){
    async canActivate(context: ExecutionContext) {
        // trj3lk ila nj7t local
        const result = (await super.canActivate(context)) as boolean;
        // nrecupiri request bach nzid fiha swl7
        const request = context.switchToHttp().getRequest();
        //sets the user in the session
        // tsra serialization t7ot user f session
        await super.logIn(request);
        return result
        
    }
}

@Injectable()

export class AuthenticateGuard implements CanActivate{
    async canActivate(context: ExecutionContext): Promise <any> {
        const req = context.switchToHttp().getRequest<Request>();
        return req.isAuthenticated();
    }
} 

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(Roles, context.getHandler());
    if (!roles) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roles) {
      return false; // If the user does not exist or does not have roles, deny access
    }

    // Use matchRoles to check if the user has any of the required roles
    return matchRoles(roles, user.roles);
  
  }
}

function matchRoles(roles: string[], userRoles: string[]): boolean {
    if (!userRoles || userRoles.length === 0) {
      return false; // If the user doesn't have any roles, return false
    }
    
    // Check if there is any intersection between the required roles and the user's roles
    return roles.some(role => userRoles.includes(role));
  }