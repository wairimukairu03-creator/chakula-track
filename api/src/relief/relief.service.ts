import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReliefService {
  constructor(private prisma: PrismaService) {}

  calculateRationBags(headcount: number): number {
    if (headcount <= 0) throw new BadRequestException('Headcount must be at least 1');
    return Math.ceil(headcount / 3);
  }

  async syncOfflineHouseholds(records: any[], enumeratorId: string) {
    const results = [];
    for (const rec of records) {
      const existing = rec.clientOfflineId
        ? await this.prisma.household.findUnique({ where: { clientOfflineId: rec.clientOfflineId } })
        : null;

      if (existing) {
        results.push(existing);
        continue;
      }

      const created = await this.prisma.household.create({
        data: {
          clientOfflineId: rec.clientOfflineId,
          headName: rec.headName,
          nationalId: rec.nationalId || null,
          phone: rec.phone,
          subCounty: rec.subCounty,
          ward: rec.ward,
          headcount: Number(rec.headcount),
          vulnerability: rec.vulnerability || 'STANDARD',
          registeredBy: enumeratorId,
        },
      });
      results.push(created);
    }
    return { syncedCount: results.length, households: results };
  }

  async verifyDispatchReceipt(dispatchId: string, receivedBags: number, clerkId: string) {
    const dispatch = await this.prisma.dispatch.findUnique({ where: { id: dispatchId } });
    if (!dispatch) throw new NotFoundException('Dispatch record not found');

    const missing = dispatch.dispatchedBags - receivedBags;
    const status = missing > 0 ? 'DISCREPANCY_FLAGGED' : 'RECEIVED';

    return this.prisma.dispatch.update({
      where: { id: dispatchId },
      data: {
        receivedBags,
        verifiedBy: clerkId,
        status,
        discrepancyNotes: missing > 0 ? `ALERT: ${missing} bags unaccounted for in transit.` : 'Verified intact',
      },
    });
  }

  async claimRationByQr(qrToken: string, cycleName: string, clerkId: string, ward: string) {
    const household = await this.prisma.household.findUnique({ where: { qrToken } });
    if (!household) throw new NotFoundException('Invalid QR Token: Household not registered');

    const existingClaim = await this.prisma.distribution.findUnique({
      where: {
        householdId_cycleName: {
          householdId: household.id,
          cycleName,
        },
      },
    });

    if (existingClaim) {
      throw new ConflictException(
        `DUPLICATE CLAIM BLOCKED: Household (${household.headName}) already collected rations for ${cycleName} at ${existingClaim.ward}.`,
      );
    }

    const allocatedBags = this.calculateRationBags(household.headcount);

    return this.prisma.distribution.create({
      data: {
        householdId: household.id,
        cycleName,
        allocatedBags,
        distributedBy: clerkId,
        ward,
      },
      include: { household: true },
    });
  }

  async getCountyAnalytics(cycleName: string) {
    const households = await this.prisma.household.findMany();
    const distributions = await this.prisma.distribution.findMany({ where: { cycleName } });
    const alerts = await this.prisma.dispatch.findMany({ where: { status: 'DISCREPANCY_FLAGGED' } });

    const totalPopulation = households.reduce((sum, h) => sum + h.headcount, 0);
    const totalBagsRequired = households.reduce((sum, h) => sum + this.calculateRationBags(h.headcount), 0);
    const bagsDistributed = distributions.reduce((sum, d) => sum + d.allocatedBags, 0);
    const estimatedBudgetKes = totalBagsRequired * 4800;

    return {
      totalHouseholds: households.length,
      totalPopulation,
      totalBagsRequired,
      bagsDistributed,
      coveragePercent: totalBagsRequired ? Math.round((bagsDistributed / totalBagsRequired) * 100) : 0,
      estimatedBudgetKes,
      theftAlerts: alerts,
    };
  }
}
