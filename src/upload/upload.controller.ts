import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { UploadService } from './upload.service';

@Controller('api/uploads')
export class UploadController {
    constructor(private readonly uploadService: UploadService) { }

    @Get('presigned-url')
    async getPresignedUrl(
        @Query('filename') filename: string,
        @Query('contentType') contentType: string,
    ) {
        if (!filename || !contentType) {
            throw new BadRequestException('Filename and contentType are required');
        }
        return this.uploadService.getPresignedUrl(filename, contentType);
    }
}
