import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
    cors: {
        origin: ['http://localhost:3001', 'http://localhost:3002'],
        credentials: true,
    },
})
export class ChatGateway implements OnGatewayConnection {
    @WebSocketServer()
    server: Server;

    constructor(private chatService: ChatService) { }

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }

    @SubscribeMessage('joinRoom')
    handleJoinRoom(
        @MessageBody() data: { userId: string },
        @ConnectedSocket() client: Socket,
    ) {
        const roomName = data.userId;
        client.join(roomName);
        console.log(`User ${data.userId} joined room ${roomName}`);
        return { event: 'joinedRoom', data: { roomName } };
    }

    @SubscribeMessage('sendMessage')
    async handleSendMessage(
        @MessageBody() data: { senderId: string; receiverId: string; content: string },
    ) {
        const { senderId, receiverId, content } = data;

        // Save message to database
        const savedMessage = await this.chatService.saveMessage(senderId, receiverId, content);

        // Emit message to receiver's room
        this.server.to(receiverId).emit('newMessage', {
            id: savedMessage.id,
            senderId: savedMessage.senderId,
            receiverId: savedMessage.receiverId,
            content: savedMessage.content,
            createdAt: savedMessage.createdAt,
        });

        return { event: 'messageSent', data: savedMessage };
    }
}
