'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import toast, { Toaster } from 'react-hot-toast';

export default function RolesPage() {
  const { data: session } = useSession();
  const [roles, setRoles] = useState([]);
  const [availableRoutes, setAvailableRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [],
    isActive: true,
  });

  useEffect(() => {
    if (session?.user?.role === 'superadmin') {
      fetchRoles();
      fetchRoutes();
    }
  }, [session]);

  const fetchRoles = async () => {
    try {
      const res = await fetch('/api/roles');
      if (res.ok) {
        const data = await res.json();
        setRoles(data.roles);
      }
    } catch (error) {
      toast.error('Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoutes = async () => {
    try {
      const res = await fetch('/api/routes');
      if (res.ok) {
        const data = await res.json();
        setAvailableRoutes(data.routes);
      }
    } catch (error) {
      toast.error('Failed to fetch routes');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingRole ? `/api/roles/${editingRole._id}` : '/api/roles';
      const method = editingRole ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(editingRole ? 'Role updated successfully' : 'Role created successfully');
        setShowModal(false);
        resetForm();
        fetchRoles();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleEdit = (role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || [],
      isActive: role.isActive,
    });
    setShowModal(true);
  };

  const handleDelete = async (roleId) => {
    if (!confirm('Are you sure you want to delete this role?')) return;

    try {
      const res = await fetch(`/api/roles/${roleId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Role deleted successfully');
        fetchRoles();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Failed to delete role');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const toggleRoleStatus = async (role) => {
    try {
      const res = await fetch(`/api/roles/${role._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !role.isActive }),
      });

      if (res.ok) {
        toast.success(`Role ${role.isActive ? 'disabled' : 'enabled'} successfully`);
        fetchRoles();
      } else {
        toast.error('Failed to update role status');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const addPermission = () => {
    setFormData({
      ...formData,
      permissions: [
        ...formData.permissions,
        { route: '', methods: ['GET'], allowed: true },
      ],
    });
  };

  const removePermission = (index) => {
    setFormData({
      ...formData,
      permissions: formData.permissions.filter((_, i) => i !== index),
    });
  };

  const updatePermission = (index, field, value) => {
    const updated = [...formData.permissions];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, permissions: updated });
  };

  const toggleMethod = (permissionIndex, method) => {
    const updated = [...formData.permissions];
    const methods = updated[permissionIndex].methods || [];
    if (methods.includes(method)) {
      updated[permissionIndex].methods = methods.filter((m) => m !== method);
    } else {
      updated[permissionIndex].methods = [...methods, method];
    }
    setFormData({ ...formData, permissions: updated });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      permissions: [],
      isActive: true,
    });
    setEditingRole(null);
  };

  if (session?.user?.role !== 'superadmin') {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 text-lg">Access Denied. Only superadmin can manage roles.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Role Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create and manage roles with granular permission control
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg font-medium"
        >
          + Add Role
        </button>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div
            key={role._id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{role.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {role.description || 'No description'}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  role.isActive
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                }`}
              >
                {role.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Permissions ({role.permissions?.length || 0})
              </p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {role.permissions?.slice(0, 3).map((perm, idx) => (
                  <div
                    key={idx}
                    className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded"
                  >
                    {perm.route === '*' ? 'All Routes' : perm.route} - {perm.methods?.join(', ')}
                  </div>
                ))}
                {role.permissions?.length > 3 && (
                  <p className="text-xs text-gray-500">+{role.permissions.length - 3} more</p>
                )}
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleEdit(role)}
                className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => toggleRoleStatus(role)}
                className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
                  role.isActive
                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {role.isActive ? 'Disable' : 'Enable'}
              </button>
              {role.name !== 'superadmin' && (
                <button
                  onClick={() => handleDelete(role._id)}
                  className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-sm transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-3xl w-full p-6 my-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {editingRole ? 'Edit Role' : 'Create Role'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Role Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={editingRole?.name === 'superadmin'}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Permissions
                  </label>
                  <button
                    type="button"
                    onClick={addPermission}
                    className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-sm transition-colors"
                  >
                    + Add Permission
                  </button>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {formData.permissions.map((permission, index) => (
                    <div
                      key={index}
                      className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          Permission {index + 1}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removePermission(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Route/Path
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={permission.route}
                              onChange={(e) =>
                                updatePermission(index, 'route', e.target.value)
                              }
                              placeholder="/dashboard or * for all"
                              className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500"
                            />
                            <select
                              value={permission.route}
                              onChange={(e) =>
                                updatePermission(index, 'route', e.target.value)
                              }
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500"
                            >
                              <option value="">Custom</option>
                              {availableRoutes.map((route) => (
                                <option key={route.path} value={route.path}>
                                  {route.path}
                                </option>
                              ))}
                              <option value="*">All Routes (*)</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                            HTTP Methods
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => toggleMethod(index, method)}
                                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                                  permission.methods?.includes(method)
                                    ? 'bg-purple-500 text-white'
                                    : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                                }`}
                              >
                                {method}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id={`allowed-${index}`}
                            checked={permission.allowed}
                            onChange={(e) =>
                              updatePermission(index, 'allowed', e.target.checked)
                            }
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                          <label
                            htmlFor={`allowed-${index}`}
                            className="ml-2 text-xs text-gray-700 dark:text-gray-300"
                          >
                            Allowed
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                  {formData.permissions.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      No permissions added. Click "Add Permission" to get started.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Active
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium"
                >
                  {editingRole ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-all font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
