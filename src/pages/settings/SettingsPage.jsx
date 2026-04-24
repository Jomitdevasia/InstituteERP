import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosConfig';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { useAuth } from '../../hooks/useAuth';
import AnnouncementsManager from './AnnouncementsManager'; // if file is in same folder
// OR if you placed it in components/settings:
// import AnnouncementsManager from '../../components/settings/AnnouncementsManager';
import './SettingsPage.css';

const SettingsPage = () => {
  const { user: currentUser, updateUserPermissions } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const allModules = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'students', label: 'Students' },
    { key: 'courses', label: 'Courses' },
    { key: 'teachers', label: 'Teachers' },
    { key: 'schedule', label: 'Schedule' },
    { key: 'exams', label: 'Exams' },
    { key: 'fees', label: 'Student Fees' },
    { key: 'finance', label: 'Finance' },
    { key: 'communication', label: 'Communication' },
    { key: 'reports', label: 'Reports' },
    { key: 'profile', label: 'My Profile' },
    { key: 'settings', label: 'Settings' },
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await axiosInstance.get('/users');
      setUsers(res.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const normalizePermissions = (rawPerms) => {
    const normalized = {};
    allModules.forEach(module => {
      const raw = rawPerms[module.key];
      if (typeof raw === 'object' && raw !== null) {
        normalized[module.key] = {
          view: raw.view === true,
          edit: raw.edit === true,
        };
      } else {
        normalized[module.key] = {
          view: raw === true,
          edit: false,
        };
      }
    });
    return normalized;
  };

  const loadPermissions = async (userId) => {
    try {
      const res = await axiosInstance.get(`/users/${userId}/permissions`);
      const rawPerms = res.data.permissions || {};
      const normalizedPerms = normalizePermissions(rawPerms);
      setPermissions(normalizedPerms);
      setSelectedUser(userId);
    } catch (err) {
      setError('Failed to load permissions');
    }
  };

  const handlePermissionChange = (moduleKey, action, checked) => {
    setPermissions(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [action]: checked,
        ...(action === 'view' && !checked ? { edit: false } : {}),
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axiosInstance.put(`/users/${selectedUser}/permissions`, { permissions });
      if (selectedUser === currentUser?.id) {
        updateUserPermissions(permissions);
      }
      setSuccess('Permissions updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save permissions');
      setTimeout(() => setError(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Settings' },
  ];

  if (loading) return <div className="settings-page">Loading users...</div>;

  return (
    <div className="settings-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <h1>User Permissions</h1>
        <p>Manage access rights for teachers and students</p>
      </div>
      {success && <Alert type="success" message={success} autoClose />}
      {error && <Alert type="error" message={error} autoClose />}
      <div className="settings-grid">
        <div className="user-list">
          <Card title="Users">
            <ul className="user-list-items">
              {users.map(u => (
                <li 
                  key={u.id} 
                  className={`user-item ${selectedUser === u.id ? 'active' : ''}`} 
                  onClick={() => loadPermissions(u.id)}
                >
                  <strong>{u.name}</strong> ({u.role})
                  <br /><small>{u.email}</small>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        {selectedUser && (
          <div className="permissions-editor">
            <Card title={`Permissions for ${users.find(u => u.id === selectedUser)?.name}`}>
              <div className="permissions-table-wrapper">
                <table className="permissions-table">
                  <thead>
                    <tr>
                      <th>Module</th>
                      <th>View</th>
                      <th>Edit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allModules.map(module => {
                      const modulePerm = permissions[module.key] || { view: false, edit: false };
                      return (
                        <tr key={module.key}>
                          <td>{module.label}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={modulePerm.view === true}
                              onChange={(e) => handlePermissionChange(module.key, 'view', e.target.checked)}
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              checked={modulePerm.edit === true}
                              onChange={(e) => handlePermissionChange(module.key, 'edit', e.target.checked)}
                              disabled={!modulePerm.view}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="form-actions">
                <Button variant="primary" onClick={handleSave} isLoading={saving}>
                  Save Changes
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* ============ ADD THE ANNOUNCEMENTS MANAGER HERE ============ */}
      <AnnouncementsManager />
    </div>
  );
};

export default SettingsPage;