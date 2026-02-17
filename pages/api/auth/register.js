import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import Role from '../../../models/Role';
import { initializeDatabase } from '../../../lib/initDB';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  await connectDB();

  try {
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

    // Get default "user" role
    let defaultRole = await Role.findOne({ name: 'user' });
    
    // If user role doesn't exist, try to initialize database or create the role
    if (!defaultRole) {
      // Try to initialize database to create all default roles
      await initializeDatabase();
      
      // Try to find user role again after initialization
      defaultRole = await Role.findOne({ name: 'user' });
      
      // If still doesn't exist, create it directly
      if (!defaultRole) {
        defaultRole = await Role.create({
          name: 'user',
          description: 'Regular user with limited access',
          permissions: [
            { route: '/dashboard', methods: ['GET'], allowed: true },
          ],
          isActive: true,
        });
      }
    }

    // Create new user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: defaultRole._id,
      isActive: true, // New registrations are active by default
    });

    // Return user without password
    const userObj = user.toObject();
    delete userObj.password;

    return res.status(201).json({
      message: 'User registered successfully',
      user: userObj,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: error.message || 'An error occurred during registration' });
  }
}
