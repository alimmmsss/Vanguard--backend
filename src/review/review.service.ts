import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../database/entities/review.entity';
import { ReviewToken } from '../database/entities/review-token.entity';
import { Driver } from '../database/entities/driver.entity';
import { SubmitReviewDto } from './dto/submit-review.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ReviewService {
    constructor(
        @InjectRepository(Review)
        private reviewRepository: Repository<Review>,
        @InjectRepository(ReviewToken)
        private reviewTokenRepository: Repository<ReviewToken>,
        @InjectRepository(Driver)
        private driverRepository: Repository<Driver>,
    ) { }

    async generateReviewLink(driverId: string) {
        const driver = await this.driverRepository.findOne({ where: { id: driverId } });
        if (!driver) {
            throw new NotFoundException('Driver not found');
        }

        const token = uuidv4();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // Valid for 7 days

        const reviewToken = this.reviewTokenRepository.create({
            driver,
            token,
            expiresAt,
        });

        await this.reviewTokenRepository.save(reviewToken);

        return {
            token,
            link: `${process.env.FRONTEND_URL}/reviews/submit?token=${token}`,
        };
    }

    async submitReview(dto: SubmitReviewDto) {
        const reviewToken = await this.reviewTokenRepository.findOne({
            where: { token: dto.token },
            relations: ['driver'],
        });

        if (!reviewToken) {
            throw new NotFoundException('Invalid token');
        }

        if (reviewToken.isUsed) {
            throw new BadRequestException('Token already used');
        }

        if (reviewToken.expiresAt < new Date()) {
            throw new BadRequestException('Token expired');
        }

        const review = this.reviewRepository.create({
            driver: reviewToken.driver,
            rating: dto.rating,
            comment: dto.comment,
        });

        await this.reviewRepository.save(review);

        reviewToken.isUsed = true;
        await this.reviewTokenRepository.save(reviewToken);

        return review;
    }
}
