import { getServerSession } from 'next-auth/next';
import { authOptions } from '../pages/api/auth/[...nextauth]';
import connectDB from './mongodb';
import Role from '../models/Role';

export async function getSession() {
  return await getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user;
}

export async function hasPermission(userRole, route, method = 'GET') {
  await connectDB();
  
  const role = await Role.findOne({ name: userRole }).lean();
  
  if (!role || !role.isActive) {
    return false;
  }

  // Superadmin has all permissions
  if (role.name === 'superadmin') {
    return true;
  }

  // Check if route matches any permission
  for (const permission of role.permissions || []) {
    // Wildcard permission
    if (permission.route === '*' && permission.allowed) {
      return true;
    }

    // Exact route match
    if (permission.route === route && permission.allowed) {
      if (!permission.methods || permission.methods.length === 0) {
        return true;
      }
      if (permission.methods.includes(method)) {
        return true;
      }
    }

    // Pattern matching (e.g., /users/*)
    if (permission.route.endsWith('*')) {
      const routePattern = permission.route.slice(0, -1);
      if (route.startsWith(routePattern) && permission.allowed) {
        if (!permission.methods || permission.methods.length === 0) {
          return true;
        }
        if (permission.methods.includes(method)) {
          return true;
        }
      }
    }
  }

  return false;
}
