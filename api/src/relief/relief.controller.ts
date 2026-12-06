import { Controller, Post, Get, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ReliefService } from './relief.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('relief')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReliefController {
  constructor(private reliefService: ReliefService, private prisma: PrismaService) {}

  @Post('households/sync')
  @Roles(Role.ENUMERATOR, Role.COUNTY_OFFICIAL)
  syncHouseholds(@Body() body: { records: any[] }, @Req() req: any) {
    return this.reliefService.syncOfflineHouseholds(body.records, req.user.userId);
  }

  @Get('households')
  getHouseholds() {
    return this.prisma.household.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('inventory')
  @Roles(Role.WAREHOUSE_MANAGER)
  addStock(@Body() body: { itemName: string; quantityBags: number; unitCostKes: number; warehouse: string }) {
    return this.prisma.inventoryBatch.create({ data: body });
  }

  @Get('inventory')
  getInventory() {
    return this.prisma.inventoryBatch.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('dispatch')
  @Roles(Role.WAREHOUSE_MANAGER)
  createDispatch(@Body() body: { itemName: string; dispatchedBags: number; destinationWard: string }, @Req() req: any) {
    return this.prisma.dispatch.create({
      data: { ...body, dispatchedBy: req.user.userId },
    });
  }

  @Get('dispatches')
  getDispatches() {
    return this.prisma.dispatch.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('dispatch/:id/verify')
  @Roles(Role.DISTRIBUTION_CLERK)
  verifyDispatch(@Param('id') id: string, @Body() body: { receivedBags: number }, @Req() req: any) {
    return this.reliefService.verifyDispatchReceipt(id, Number(body.receivedBags), req.user.userId);
  }

  @Post('claim')
  @Roles(Role.DISTRIBUTION_CLERK)
  claimRation(@Body() body: { qrToken: string; cycleName: string; ward: string }, @Req() req: any) {
    return this.reliefService.claimRationByQr(body.qrToken, body.cycleName, req.user.userId, body.ward);
  }

  @Get('analytics')
  @Roles(Role.COUNTY_OFFICIAL, Role.WAREHOUSE_MANAGER)
  getAnalytics(@Query('cycle') cycle = '2026-DEC-CYCLE-1') {
    return this.reliefService.getCountyAnalytics(cycle);
  }
}
