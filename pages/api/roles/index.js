import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import Role from '../../../models/Role';
import { hasPermission } from '../../../lib/auth';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await connectDB();

  // Only superadmin can manage roles
  if (session.user.role !== 'superadmin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.method === 'GET') {
    try {
      const roles = await Role.find().sort({ createdAt: -1 }).lean();
      return res.status(200).json({ roles });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { name, description, permissions, isActive } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Role name is required' });
      }

      const existingRole = await Role.findOne({ name });
      if (existingRole) {
        return res.status(400).json({ error: 'Role with this name already exists' });
      }

      const role = await Role.create({
        name,
        description,
        permissions: permissions || [],
        isActive: isActive !== undefined ? isActive : true,
      });

      return res.status(201).json({ role });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
