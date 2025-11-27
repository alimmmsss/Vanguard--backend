import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateUnavailableDateDto {
    @IsDateString()
    startDate: string;

    @IsDateString()
    endDate: string;

    @IsString()
    @IsOptional()
    reason?: string;
}
