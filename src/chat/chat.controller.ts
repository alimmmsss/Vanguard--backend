import { Controller, Get, Param } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('api/chat')
export class ChatController {
    constructor(private chatService: ChatService) { }

    @Get('history/:user1/:user2')
    async getHistory(
        @Param('user1') user1: string,
        @Param('user2') user2: string,
    ) {
        const messages = await this.chatService.getMessageHistory(user1, user2);
        return {
            user1,
            user2,
            messages,
            count: messages.length,
        };
    }
}
