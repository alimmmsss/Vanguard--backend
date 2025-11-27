import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { User } from './user.entity';
import { UnavailableDate } from './unavailable-date.entity';
import { Vehicle } from './vehicle.entity';

@Entity('drivers')
export class Driver {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => User, (user) => user.driverProfile)
    @JoinColumn()
    user: User;

    @Column()
    nid: string;

    @Column()
    licenseNumber: string;

    @Column({ default: false })
    isVerified: boolean;

    @Column({ default: 'offline' }) // online, offline
    availabilityStatus: string;

    @Index({ spatial: true })
    @Column({
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326,
        nullable: true,
    })
    baseLocation: any;

    @OneToMany(() => UnavailableDate, (date) => date.driver)
    unavailableDates: UnavailableDate[];

    @OneToMany(() => Vehicle, (vehicle) => vehicle.driver)
    vehicles: Vehicle[];
}
