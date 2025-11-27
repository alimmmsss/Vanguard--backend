import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Index } from 'typeorm';
import { Driver } from './driver.entity';

@Entity('unavailable_dates')
@Index(['driver', 'startDate', 'endDate']) // Composite index for filtering
export class UnavailableDate {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Driver, (driver) => driver.unavailableDates)
    driver: Driver;

    @Column({ type: 'date' })
    startDate: Date;

    @Column({ type: 'date' })
    endDate: Date;

    @Column({ type: 'text', nullable: true })
    reason: string;
}
