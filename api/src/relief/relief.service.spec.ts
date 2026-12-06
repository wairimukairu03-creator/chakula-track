import { Test } from '@nestjs/testing';
import { ReliefService } from './relief.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, BadRequestException } from '@nestjs/common';

describe('ReliefService (Risky Logic Tests)', () => {
  let service: ReliefService;
  const mockPrisma = {
    household: { findUnique: jest.fn(), create: jest.fn() },
    distribution: { findUnique: jest.fn(), create: jest.fn() },
    dispatch: { findUnique: jest.fn(), update: jest.fn() },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ReliefService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get<ReliefService>(ReliefService);
  });

  it('calculates exact ration bags per household headcount', () => {
    expect(service.calculateRationBags(1)).toBe(1);
    expect(service.calculateRationBags(6)).toBe(2);
    expect(service.calculateRationBags(7)).toBe(3);
    expect(() => service.calculateRationBags(0)).toThrow(BadRequestException);
  });

  it('blocks duplicate food collection in the same distribution cycle', async () => {
    mockPrisma.household.findUnique.mockResolvedValue({ id: 'hh-1', headName: 'Amina Ekal' });
    mockPrisma.distribution.findUnique.mockResolvedValue({ id: 'dist-1', ward: 'Kakuma' });

    await expect(
      service.claimRationByQr('qr-123', '2026-DEC-CYCLE-1', 'clerk-1', 'Lodwar'),
    ).rejects.toThrow(ConflictException);
  });

  it('flags DISCREPANCY_FLAGGED when received bags are less than dispatched bags', async () => {
    mockPrisma.dispatch.findUnique.mockResolvedValue({ id: 'disp-1', dispatchedBags: 500 });
    mockPrisma.dispatch.update.mockImplementation(({ data }) => Promise.resolve(data));

    const res = await service.verifyDispatchReceipt('disp-1', 470, 'clerk-1');
    expect(res.status).toBe('DISCREPANCY_FLAGGED');
    expect(res.discrepancyNotes).toContain('30 bags unaccounted for');
  });
});
