import * as bcrypt from 'bcrypt';

export  function encodePasswrod(rawpasswprd:string) {
    const Salt = bcrypt.genSaltSync();
    return bcrypt.hashSync(rawpasswprd,Salt);
    
}
export function comparePassword(rawpasswprd: string , hash: string){
return bcrypt.compareSync(rawpasswprd,hash);

}