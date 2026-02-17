import connectDB from './mongodb';
import User from '../models/User';
import Role from '../models/Role';

export async function initializeDatabase() {
  try {
    await connectDB();

    // Check if superadmin role exists
    let superAdminRole = await Role.findOne({ name: 'superadmin' });
    
    if (!superAdminRole) {
      // Create superadmin role with all permissions
      superAdminRole = await Role.create({
        name: 'superadmin',
        description: 'Super Administrator with full access',
        permissions: [
          {
            route: '*',
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
            allowed: true,
          },
        ],
        isActive: true,
      });
    }

    // Check if admin user exists
    const adminUser = await User.findOne({ email: 'admin@example.com' });
    
    if (!adminUser) {
      // Create default admin user
      await User.create({
        name: 'Super Admin',
        email: 'admin@example.com',
        password: 'admin123', // Will be hashed by pre-save hook
        role: superAdminRole._id,
        isActive: true,
      });
    }

    // Create default roles if they don't exist
    const defaultRoles = [
      {
        name: 'admin',
        description: 'Administrator with management access',
        permissions: [
          { route: '/dashboard', methods: ['GET'], allowed: true },
          { route: '/users', methods: ['GET', 'POST', 'PUT'], allowed: true },
        ],
      },
      {
        name: 'user',
        description: 'Regular user with limited access',
        permissions: [
          { route: '/dashboard', methods: ['GET'], allowed: true },
        ],
      },
    ];

    for (const roleData of defaultRoles) {
      const existingRole = await Role.findOne({ name: roleData.name });
      if (!existingRole) {
        await Role.create(roleData);
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Database initialization error:', error);
    return { success: false, error: error.message };
  }
}
