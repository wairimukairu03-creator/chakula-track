import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new Pool({ connectionString: process.env.DIRECT_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash('Password123!', 10);

  const users = [
    { name: 'Hon. David Ekai', email: 'official@turkana.go.ke', role: Role.COUNTY_OFFICIAL },
    { name: 'Grace Akiru', email: 'warehouse@turkana.go.ke', role: Role.WAREHOUSE_MANAGER },
    { name: 'Peter Lokale', email: 'enumerator@turkana.go.ke', role: Role.ENUMERATOR },
    { name: 'Sarah Nacho', email: 'clerk@turkana.go.ke', role: Role.DISTRIBUTION_CLERK },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password, subCounty: 'Turkana West' },
    });
  }

  console.log('Seeded 4 demo role accounts successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
