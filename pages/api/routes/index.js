import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import connectDB from '../../../lib/mongodb';
import Role from '../../../models/Role';

// This endpoint returns all available routes in the application
export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await connectDB();

  // Only superadmin can access route list
  if (session.user.role !== 'superadmin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.method === 'GET') {
    const routes = [
      { path: '/dashboard', name: 'Dashboard', description: 'Main dashboard page' },
      { path: '/users', name: 'User Management', description: 'Manage users' },
      { path: '/roles', name: 'Role Management', description: 'Manage roles and permissions' },
      { path: '/settings', name: 'Settings', description: 'Application settings' },
      { path: '/profile', name: 'Profile', description: 'User profile page' },
      { path: '/api/users', name: 'Users API', description: 'User management API' },
      { path: '/api/roles', name: 'Roles API', description: 'Role management API' },
    ];

    return res.status(200).json({ routes });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
