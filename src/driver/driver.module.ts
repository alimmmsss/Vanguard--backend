import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { Driver } from '../database/entities/driver.entity';
import { UnavailableDate } from '../database/entities/unavailable-date.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Driver, UnavailableDate])],
  controllers: [DriverController],
  providers: [DriverService],
})
export class DriverModule { }
