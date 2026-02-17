import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import Role from '../../../models/Role';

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

  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const role = await Role.findById(id).lean();
      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }
      return res.status(200).json({ role });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { name, description, permissions, isActive } = req.body;

      const role = await Role.findById(id);
      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      // Don't allow modifying superadmin role name
      if (role.name === 'superadmin' && name && name !== 'superadmin') {
        return res.status(400).json({ error: 'Cannot modify superadmin role name' });
      }

      if (name) role.name = name;
      if (description !== undefined) role.description = description;
      if (permissions !== undefined) role.permissions = permissions;
      if (isActive !== undefined) role.isActive = isActive;

      role.updatedAt = Date.now();
      await role.save();

      return res.status(200).json({ role });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const role = await Role.findById(id);
      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      // Don't allow deleting superadmin role
      if (role.name === 'superadmin') {
        return res.status(400).json({ error: 'Cannot delete superadmin role' });
      }

      await Role.findByIdAndDelete(id);

      return res.status(200).json({ message: 'Role deleted successfully' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
