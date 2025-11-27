import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { Review } from '../database/entities/review.entity';
import { ReviewToken } from '../database/entities/review-token.entity';
import { Driver } from '../database/entities/driver.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ReviewToken, Driver])],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule { }
