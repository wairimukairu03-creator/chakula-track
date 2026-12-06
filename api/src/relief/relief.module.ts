import { Module } from '@nestjs/common';
import { ReliefService } from './relief.service';
import { ReliefController } from './relief.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [ReliefService, PrismaService],
  controllers: [ReliefController],
})
export class ReliefModule {}
