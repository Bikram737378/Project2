import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { Admin, ADMIN_ROLES } from './src/models/admin.model.js';
import { env } from './src/config/env.js';

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(env.mongoUri);
    const existingSuperAdmin = await Admin.findOne({ role: ADMIN_ROLES.SUPER_ADMIN });
    if (!existingSuperAdmin) {
      const passwordHash = await bcrypt.hash('@#Admin990', 10);
      await Admin.create({
        email: 'superadmin@library.com',
        passwordHash,
        name: 'Super Admin',
        role: ADMIN_ROLES.SUPER_ADMIN
      });
      console.log('Superadmin account created successfully');
    } else {
      console.log('Superadmin account already exists');
    }
  } catch (error) {
    console.error('Error seeding superadmin:', error);
  } finally {
    await mongoose.disconnect();
  }
};

seedSuperAdmin();
