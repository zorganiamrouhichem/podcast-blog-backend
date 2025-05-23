import { ISession } from "connect-typeorm";
import { Column, DeleteDateColumn, Entity, Index, PrimaryColumn } from "typeorm";
import { randomBytes } from "crypto";



@Entity({name: 'sessions'})
export class SessionEntity implements ISession{
    @Index()
    @Column("bigint")
    public expiredAt = Date.now();

    @PrimaryColumn("varchar", { length: 255 })
    public id: string = randomBytes(16).toString("base64");

    @Column("text")
    public json = "";

    @DeleteDateColumn()
    public destroyedAt?: Date;
    
}