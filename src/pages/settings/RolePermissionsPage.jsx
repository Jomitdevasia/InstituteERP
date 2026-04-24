import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosConfig';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import './SettingsPages.css';

const RolePermissionsPage = () => {
  const [permissionsData, setPermissionsData] = useState([]); // array of { role, permissions: { moduleKey: { view, edit } } }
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
  ];

  useEffect(() => {
    loadPermissions();
  }, []);

  // Convert old "modules" array to new granular format if needed
  const migrateToGranular = (roleData) => {
    // If the data already has a "permissions" object, return as is
    if (roleData.permissions && typeof roleData.permissions === 'object') {
      // Ensure every module from allModules exists (fallback)
      const migrated = { ...roleData.permissions };
      for (const mod of allModules) {
        if (!migrated[mod.key]) {
          migrated[mod.key] = { view: false, edit: false };
        } else if (typeof migrated[mod.key] === 'boolean') {
          // Very old format where value was just true/false -> treat as view
          migrated[mod.key] = { view: migrated[mod.key], edit: false };
        }
      }
      return migrated;
    }
    // Old style: has "modules" array
    const newPerms = {};
    for (const mod of allModules) {
      const hasModule = roleData.modules?.includes(mod.key) || false;
      // By default, if module is present, grant view only (edit false)
      newPerms[mod.key] = { view: hasModule, edit: false };
    }
    return newPerms;
  };

  const loadPermissions = async () => {
    try {
      const res = await axiosInstance.get('/role-permissions');
      let data = res.data;
      // Convert to new format if necessary
      if (Array.isArray(data)) {
        data = data.map(roleItem => ({
          role: roleItem.role,
          permissions: migrateToGranular(roleItem),
        }));
      }
      setPermissionsData(data);
    } catch (err) {
      setError('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  // Toggle view permission for a specific role and module
  const handleViewToggle = (role, moduleKey, checked) => {
    setPermissionsData(prev =>
      prev.map(r => {
        if (r.role !== role) return r;
        const currentPerm = r.permissions[moduleKey] || { view: false, edit: false };
        const updatedPerm = {
          view: checked,
          edit: checked ? currentPerm.edit : false, // if view is disabled, also disable edit
        };
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [moduleKey]: updatedPerm,
          },
        };
      })
    );
  };

  // Toggle edit permission for a specific role and module
  const handleEditToggle = (role, moduleKey, checked) => {
    setPermissionsData(prev =>
      prev.map(r => {
        if (r.role !== role) return r;
        const currentPerm = r.permissions[moduleKey] || { view: false, edit: false };
        const updatedPerm = {
          view: currentPerm.view,
          edit: checked && currentPerm.view, // cannot have edit without view
        };
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [moduleKey]: updatedPerm,
          },
        };
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      // Save each role's permissions individually
      for (const rolePerm of permissionsData) {
        await axiosInstance.put(`/role-permissions/${rolePerm.role}`, {
          permissions: rolePerm.permissions, // send full granular object
        });
      }
      setSuccess('Permissions saved successfully');
    } catch (err) {
      setError('Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Settings' },
  ];

  if (loading) return <div className="settings-page">Loading...</div>;

  return (
    <div className="settings-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <h1>Role Permissions</h1>
        <p>Control which modules each role can access (View) and modify (Edit)</p>
      </div>
      {success && <Alert type="success" message={success} autoClose />}
      {error && <Alert type="error" message={error} autoClose />}
      {permissionsData.map(rolePerm => (
        <Card key={rolePerm.role} title={`${rolePerm.role.charAt(0).toUpperCase() + rolePerm.role.slice(1)} Role`}>
          <div className="permissions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {allModules.map(module => {
              const perm = rolePerm.permissions[module.key] || { view: false, edit: false };
              return (
                <div key={module.key} className="permission-item" style={{ border: '1px solid #e2e8f0', padding: '0.5rem', borderRadius: '6px' }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{module.label}</div>
                  <label style={{ marginRight: '1rem' }}>
                    <input
                      type="checkbox"
                      checked={perm.view}
                      onChange={(e) => handleViewToggle(rolePerm.role, module.key, e.target.checked)}
                    />{' '}
                    View
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={perm.edit}
                      onChange={(e) => handleEditToggle(rolePerm.role, module.key, e.target.checked)}
                      disabled={!perm.view}
                    />{' '}
                    Edit
                  </label>
                </div>
              );
            })}
          </div>
        </Card>
      ))}
      <div className="settings-actions">
        <Button variant="primary" onClick={handleSave} isLoading={saving}>
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default RolePermissionsPage;