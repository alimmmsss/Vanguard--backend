import { Controller, Post, Body, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ReviewService } from './review.service';
import { SubmitReviewDto } from './dto/submit-review.dto';

@Controller('api/reviews')
export class ReviewController {
    constructor(private readonly reviewService: ReviewService) { }

    @Post('generate-link')
    generateLink(@Query('driverId') driverId: string) {
        return this.reviewService.generateReviewLink(driverId);
    }

    @Post('submit')
    @UsePipes(new ValidationPipe({ transform: true }))
    submitReview(@Body() dto: SubmitReviewDto) {
        return this.reviewService.submitReview(dto);
    }
}
