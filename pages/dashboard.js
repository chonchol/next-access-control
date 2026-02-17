'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Dashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRoles: 0,
    activeUsers: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, rolesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/roles'),
      ]);

      if (usersRes.ok && rolesRes.ok) {
        const usersData = await usersRes.json();
        const rolesData = await rolesRes.json();

        setStats({
          totalUsers: usersData.users?.length || 0,
          totalRoles: rolesData.roles?.length || 0,
          activeUsers: usersData.users?.filter((u) => u.isActive).length || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: '👥',
      gradient: 'gradient-bg',
      link: '/users',
    },
    {
      title: 'Active Users',
      value: stats.activeUsers,
      icon: '✅',
      gradient: 'gradient-bg-4',
      link: '/users',
    },
    {
      title: 'Total Roles',
      value: stats.totalRoles,
      icon: '🎭',
      gradient: 'gradient-bg-2',
      link: '/roles',
    },
    {
      title: 'Your Role',
      value: session?.user?.role || 'N/A',
      icon: '🔐',
      gradient: 'gradient-bg-3',
      link: '/roles',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {session?.user?.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your users, roles, and permissions from this dashboard.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <Link
            key={index}
            href={card.link}
            className="block transform transition-all hover:scale-105"
          >
            <div className={`${card.gradient} rounded-xl p-6 text-white shadow-lg`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">{card.icon}</span>
                <div className="text-right">
                  <p className="text-3xl font-bold">{card.value}</p>
                  <p className="text-sm opacity-90">{card.title}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              href="/users"
              className="block px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              👥 Manage Users
            </Link>
            <Link
              href="/roles"
              className="block px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all"
            >
              🎭 Manage Roles & Permissions
            </Link>
            {session?.user?.role === 'superadmin' && (
              <Link
                href="/settings"
                className="block px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all"
              >
                ⚙️ System Settings
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Your Information
          </h2>
          <div className="space-y-2 text-gray-600 dark:text-gray-400">
            <p>
              <span className="font-medium text-gray-900 dark:text-white">Name:</span>{' '}
              {session?.user?.name}
            </p>
            <p>
              <span className="font-medium text-gray-900 dark:text-white">Email:</span>{' '}
              {session?.user?.email}
            </p>
            <p>
              <span className="font-medium text-gray-900 dark:text-white">Role:</span>{' '}
              <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded text-sm font-medium">
                {session?.user?.role}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
