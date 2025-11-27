import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Driver } from './driver.entity';

@Entity('vehicles')
export class Vehicle {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Driver, (driver) => driver.vehicles)
    driver: Driver;

    @Column()
    make: string;

    @Column()
    model: string;

    @Column()
    year: number;

    @Column({ type: 'jsonb', nullable: true })
    specs: any;

    @Column('simple-array', { nullable: true })
    photos: string[];

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    dailyRate: number;
}
