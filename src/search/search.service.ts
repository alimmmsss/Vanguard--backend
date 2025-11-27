import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Driver } from '../database/entities/driver.entity';
import { SearchVehiclesDto } from './dto/search-vehicles.dto';
import { SubscriptionStatus } from '../database/entities/subscription.entity';

@Injectable()
export class SearchService {
    constructor(
        @InjectRepository(Driver)
        private driverRepository: Repository<Driver>,
    ) { }

    async searchVehicles(params: SearchVehiclesDto) {
        const { lat, lng, radius, startDate, endDate } = params;

        // 1. Geo Filter: Find drivers within radius
        // 2. Date Filter: Exclude drivers with overlapping UnavailableDates
        // 3. Status Filter: availabilityStatus = 'online' AND active subscription

        const query = this.driverRepository.createQueryBuilder('driver')
            .leftJoinAndSelect('driver.user', 'user')
            .leftJoinAndSelect('driver.vehicles', 'vehicle')
            .leftJoinAndSelect('driver.unavailableDates', 'unavailableDate')
            // Join subscription to check status
            .leftJoin('driver.user', 'u') // We need to join user again or use relation if setup? 
            // Actually subscription is on Driver or User? 
            // In my entity definition: Subscription -> Driver. So let's join subscription.
            .leftJoin('Subscription', 'subscription', 'subscription.driverId = driver.id')

            .where('driver.availabilityStatus = :status', { status: 'online' })
            .andWhere('ST_DWithin(driver.baseLocation, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326), :radius)', {
                lng,
                lat,
                radius, // PostGIS ST_DWithin uses meters for geography type, but if using geometry(Point, 4326) it uses degrees. 
                // Wait, I defined it as geometry(Point, 4326). 
                // For distance in meters with geometry 4326, we should cast to geography or use ST_DistanceSphere/ST_DWithin with geography.
                // Let's cast to geography for the distance check: driver.baseLocation::geography
            })

            // Check for active subscription
            .andWhere('subscription.status = :subStatus', { subStatus: SubscriptionStatus.ACTIVE })
            .andWhere('subscription.endDate > :now', { now: new Date() })

            // Exclude drivers with unavailable dates overlapping the requested range
            .andWhere(qb => {
                const subQuery = qb.subQuery()
                    .select('ud.driverId')
                    .from('unavailable_dates', 'ud')
                    .where('ud.driverId = driver.id')
                    .andWhere('(ud.startDate <= :endDate AND ud.endDate >= :startDate)')
                    .getQuery();
                return 'NOT EXISTS ' + subQuery;
            })
            .setParameter('startDate', startDate)
            .setParameter('endDate', endDate);

        // Fix for ST_DWithin with geometry type to use meters:
        // ST_DWithin(driver.baseLocation::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)
        // Let's rewrite the where clause for location

        // Resetting the query to apply the geography cast correctly
        const drivers = await this.driverRepository.createQueryBuilder('driver')
            .leftJoinAndSelect('driver.vehicles', 'vehicle')
            .leftJoin('Subscription', 'subscription', 'subscription.driverId = driver.id')
            .where('driver.availabilityStatus = :status', { status: 'online' })
            .andWhere('ST_DWithin(driver.baseLocation::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)', {
                lng,
                lat,
                radius,
            })
            .andWhere('subscription.status IN (:...statuses)', { statuses: [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIAL] })
            .andWhere('subscription.endDate > :now', { now: new Date() })
            .andWhere(qb => {
                const subQuery = qb.subQuery()
                    .select('1')
                    .from('unavailable_dates', 'ud')
                    .where('ud.driverId = driver.id')
                    .andWhere('(ud.startDate <= :endDate AND ud.endDate >= :startDate)') // Overlap check
                    .getQuery();
                return 'NOT EXISTS ' + subQuery;
            })
            .setParameter('startDate', startDate)
            .setParameter('endDate', endDate)
            .getMany();

        return drivers;
    }
}
