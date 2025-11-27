import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchVehiclesDto {
    @IsNumber()
    @Type(() => Number)
    lat: number;

    @IsNumber()
    @Type(() => Number)
    lng: number;

    @IsNumber()
    @Type(() => Number)
    radius: number; // in meters

    @IsDateString()
    startDate: string;

    @IsDateString()
    endDate: string;
}
