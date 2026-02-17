import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import Role from '../../../models/Role';
import { hasPermission } from '../../../lib/auth';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await connectDB();

  const { id } = req.query;

  // Check permission
  const canAccess = await hasPermission(session.user.role, '/api/users', req.method);
  if (!canAccess) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.method === 'GET') {
    try {
      const user = await User.findById(id)
        .populate('role', 'name description')
        .select('-password')
        .lean();

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({ user });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { name, email, password, roleId, isActive } = req.body;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (name) user.name = name;
      if (email) user.email = email;
      if (password) user.password = password; // Will be hashed by pre-save hook
      if (roleId) {
        const role = await Role.findById(roleId);
        if (!role) {
          return res.status(400).json({ error: 'Invalid role' });
        }
        user.role = roleId;
      }
      if (isActive !== undefined) user.isActive = isActive;

      user.updatedAt = Date.now();
      await user.save();

      const userObj = user.toObject();
      delete userObj.password;

      return res.status(200).json({ user: userObj });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Don't allow deleting superadmin
      const role = await Role.findById(user.role);
      if (role && role.name === 'superadmin') {
        return res.status(400).json({ error: 'Cannot delete superadmin user' });
      }

      await User.findByIdAndDelete(id);

      return res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
