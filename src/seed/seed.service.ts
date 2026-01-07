import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../organizations/organization.entity';
import { User, UserRole } from '../users/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  private async seed() {
    const existingOrg = await this.organizationRepository.findOne({
      where: { name: 'Main Org' },
    });

    if (existingOrg) {
      console.log('✅ Seed data already exists. Skipping seeding.');
      return;
    }

    console.log('🌱 Starting database seeding...');

    const organization = this.organizationRepository.create({
      name: 'Main Org',
      parentId: null,
    });
    const savedOrg = await this.organizationRepository.save(organization);
    console.log('✅ Created organization: Main Org');

    const passwordHash = await bcrypt.hash('password123', 10);

    const owner = this.userRepository.create({
      email: 'owner@test.com',
      passwordHash,
      role: UserRole.OWNER,
      organization: savedOrg,
    });
    await this.userRepository.save(owner);
    console.log('✅ Created user: owner@test.com (OWNER)');

    const admin = this.userRepository.create({
      email: 'admin@test.com',
      passwordHash,
      role: UserRole.ADMIN,
      organization: savedOrg,
    });
    await this.userRepository.save(admin);
    console.log('✅ Created user: admin@test.com (ADMIN)');

    const viewer = this.userRepository.create({
      email: 'viewer@test.com',
      passwordHash,
      role: UserRole.VIEWER,
      organization: savedOrg,
    });
    await this.userRepository.save(viewer);
    console.log('✅ Created user: viewer@test.com (VIEWER)');

    console.log('🎉 Database seeding completed!');
    console.log('\n📝 Test Users:');
    console.log('   Role    | Email              | Password');
    console.log('   --------|--------------------|-----------');
    console.log('   OWNER   | owner@test.com     | password123');
    console.log('   ADMIN   | admin@test.com     | password123');
    console.log('   VIEWER  | viewer@test.com    | password123');
    console.log('');
  }
}

