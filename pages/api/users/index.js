import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import Role from '../../../models/Role';
import { hasPermission } from '../../../lib/auth';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await connectDB();

  // Check permission
  const canAccess = await hasPermission(session.user.role, '/api/users', req.method);
  if (!canAccess) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.method === 'GET') {
    try {
      const users = await User.find()
        .populate('role', 'name description')
        .select('-password')
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({ users });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { name, email, password, roleId, isActive } = req.body;

      if (!name || !email || !password || !roleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }

      const role = await Role.findById(roleId);
      if (!role) {
        return res.status(400).json({ error: 'Invalid role' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: roleId,
        isActive: isActive !== undefined ? isActive : true,
      });

      const userObj = user.toObject();
      delete userObj.password;

      return res.status(201).json({ user: userObj });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
