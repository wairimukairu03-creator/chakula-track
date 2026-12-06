import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import  request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Relief Distribution Flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('rejects unauthenticated access to county analytics', () => {
    return request(app.getHttpServer()).get('/relief/analytics').expect(401);
  });

  afterAll(async () => {
    await app.close();
  });
});
