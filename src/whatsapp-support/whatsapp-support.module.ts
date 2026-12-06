import { Module } from '@nestjs/common';
import { WhatsAppSupportController } from './whatsapp-support.controller';
import { WhatsAppSupportService } from './whatsapp-support.service';

@Module({
  controllers: [WhatsAppSupportController],
  providers: [WhatsAppSupportService],
})
export class WhatsAppSupportModule {}
