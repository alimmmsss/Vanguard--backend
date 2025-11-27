import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Subscription, SubscriptionStatus } from '../database/entities/subscription.entity';

@Injectable()
export class SubscriptionService {
    private readonly logger = new Logger(SubscriptionService.name);

    constructor(
        @InjectRepository(Subscription)
        private subscriptionRepository: Repository<Subscription>,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async handleCron() {
        this.logger.debug('Checking for expired subscriptions...');

        const now = new Date();
        const result = await this.subscriptionRepository.update(
            {
                endDate: LessThan(now),
                status: SubscriptionStatus.ACTIVE,
            },
            {
                status: SubscriptionStatus.EXPIRED,
            },
        );

        this.logger.debug(`Expired ${result.affected} subscriptions.`);
    }
}
