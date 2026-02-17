import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import Role from '../../../models/Role';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  await connectDB();

  try {
    // Check if user is superadmin
    const session = await getServerSession(req, res, authOptions);
    
    // Allow creation without auth only if no superadmin exists (first time setup)
    const existingSuperadmin = await User.findOne()
      .populate('role')
      .lean();
    
    let isSuperadmin = false;
    if (session) {
      const userRole = await Role.findById(session.user.roleId || session.user.role);
      isSuperadmin = userRole?.name === 'superadmin';
    }

    // Only allow if user is superadmin OR if no users exist (first setup)
    if (!isSuperadmin && existingSuperadmin) {
      return res.status(403).json({ error: 'Only superadmin can create superadmin users' });
    }

    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Get superadmin role
    let superAdminRole = await Role.findOne({ name: 'superadmin' });
    
    if (!superAdminRole) {
      // Create superadmin role if it doesn't exist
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

    // Create superadmin user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: superAdminRole._id,
      isActive: true,
    });

    // Return user without password
    const userObj = user.toObject();
    delete userObj.password;

    return res.status(201).json({
      message: 'Superadmin user created successfully',
      user: userObj,
    });
  } catch (error) {
    console.error('Create superadmin error:', error);
    return res.status(500).json({ error: error.message || 'An error occurred' });
  }
}
