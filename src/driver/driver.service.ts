import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Driver } from '../database/entities/driver.entity';
import { UnavailableDate } from '../database/entities/unavailable-date.entity';
import { CreateUnavailableDateDto } from './dto/create-unavailable-date.dto';

@Injectable()
export class DriverService {
    constructor(
        @InjectRepository(Driver)
        private driverRepository: Repository<Driver>,
        @InjectRepository(UnavailableDate)
        private unavailableDateRepository: Repository<UnavailableDate>,
    ) { }

    async getAvailability(driverId: string) {
        return this.unavailableDateRepository.find({
            where: { driver: { id: driverId } },
            order: { startDate: 'ASC' },
        });
    }

    async addUnavailableDate(driverId: string, dto: CreateUnavailableDateDto) {
        const driver = await this.driverRepository.findOne({ where: { id: driverId } });
        if (!driver) {
            throw new NotFoundException('Driver not found');
        }

        // Validation: Ensure no overlap with existing dates
        const overlap = await this.unavailableDateRepository.createQueryBuilder('ud')
            .where('ud.driverId = :driverId', { driverId })
            .andWhere('(ud.startDate <= :endDate AND ud.endDate >= :startDate)', {
                startDate: dto.startDate,
                endDate: dto.endDate,
            })
            .getOne();

        if (overlap) {
            throw new BadRequestException('Selected dates overlap with existing unavailable dates');
        }

        const unavailableDate = this.unavailableDateRepository.create({
            driver,
            startDate: dto.startDate,
            endDate: dto.endDate,
            reason: dto.reason,
        });

        return this.unavailableDateRepository.save(unavailableDate);
    }

    async removeUnavailableDate(driverId: string, dateId: string) {
        const date = await this.unavailableDateRepository.findOne({
            where: { id: dateId, driver: { id: driverId } },
        });

        if (!date) {
            throw new NotFoundException('Unavailable date not found');
        }

        return this.unavailableDateRepository.remove(date);
    }
}
