import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Driver } from './driver.entity';

@Entity('review_tokens')
export class ReviewToken {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Driver)
    driver: Driver;

    @Column({ unique: true })
    token: string;

    @Column({ default: false })
    isUsed: boolean;

    @Column({ type: 'timestamp' })
    expiresAt: Date;

    @CreateDateColumn()
    createdAt: Date;
}
