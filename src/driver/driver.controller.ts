import { Controller, Get, Post, Delete, Body, Param, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { DriverService } from './driver.service';
import { CreateUnavailableDateDto } from './dto/create-unavailable-date.dto';

@Controller('api/driver')
export class DriverController {
    constructor(private readonly driverService: DriverService) { }

    @Get('availability')
    getAvailability(@Query('driverId') driverId: string) {
        return this.driverService.getAvailability(driverId);
    }

    @Post('availability')
    @UsePipes(new ValidationPipe({ transform: true }))
    addUnavailableDate(
        @Query('driverId') driverId: string,
        @Body() dto: CreateUnavailableDateDto,
    ) {
        return this.driverService.addUnavailableDate(driverId, dto);
    }

    @Delete('availability/:id')
    removeUnavailableDate(
        @Query('driverId') driverId: string,
        @Param('id') id: string,
    ) {
        return this.driverService.removeUnavailableDate(driverId, id);
    }
}
