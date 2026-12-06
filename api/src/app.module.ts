import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ReliefModule } from './relief/relief.module';

@Module({
  imports: [AuthModule, ReliefModule],
})
export class AppModule {}
