import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './database/entities/user.entity';
import { Driver } from './database/entities/driver.entity';
import { Vehicle } from './database/entities/vehicle.entity';
import { UnavailableDate } from './database/entities/unavailable-date.entity';

import { Subscription } from './database/entities/subscription.entity';
import { Review } from './database/entities/review.entity';
import { ReviewToken } from './database/entities/review-token.entity';
import { Message } from './database/entities/message.entity';
import { SearchModule } from './search/search.module';
import { DriverModule } from './driver/driver.module';
import { UploadModule } from './upload/upload.module';
import { ReviewModule } from './review/review.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [User, Driver, Vehicle, UnavailableDate, Subscription, Review, ReviewToken, Message],
        synchronize: true, // Set to false in production
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    SearchModule,
    DriverModule,
    UploadModule,
    ReviewModule,
    SubscriptionModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
