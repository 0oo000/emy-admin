import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { CustomerServiceService } from './customer-service.service';
import { 
  CustomerServiceController, 
  AdminCustomerServiceController,
  CustomerServiceWebhookController 
} from './customer-service.controller';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  controllers: [
    CustomerServiceController,
    AdminCustomerServiceController,
    CustomerServiceWebhookController
  ],
  providers: [CustomerServiceService],
  exports: [CustomerServiceService],
})
export class CustomerServiceModule {}

