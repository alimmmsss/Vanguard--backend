import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../database/entities/message.entity';

@Injectable()
export class ChatService {
    constructor(
        @InjectRepository(Message)
        private messageRepository: Repository<Message>,
    ) { }

    async saveMessage(senderId: string, receiverId: string, content: string): Promise<Message> {
        const message = this.messageRepository.create({
            senderId,
            receiverId,
            content,
        });
        return await this.messageRepository.save(message);
    }

    async getMessageHistory(user1: string, user2: string): Promise<Message[]> {
        return await this.messageRepository
            .createQueryBuilder('message')
            .where(
                '(message.senderId = :user1 AND message.receiverId = :user2) OR (message.senderId = :user2 AND message.receiverId = :user1)',
                { user1, user2 }
            )
            .orderBy('message.createdAt', 'ASC')
            .getMany();
    }
}
