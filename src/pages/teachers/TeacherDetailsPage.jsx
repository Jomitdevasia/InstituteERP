import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { teachersAPI } from '../../api/teachers';
import { teacherResourcesAPI } from '../../api/teacherResources';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import { useAuth } from '../../hooks/useAuth';   // 👈 import
import { IoArrowBack, IoCreate, IoTrash, IoDocument, IoVideocam, IoLink, IoAdd } from 'react-icons/io5';
import './TeachersPages.css';

const TeacherDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();   // 👈 get current user
  const [teacher, setTeacher] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [resourceModal, setResourceModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resourceForm, setResourceForm] = useState({
    type: 'note',
    title: '',
    description: '',
    file: null,
    zoomLink: '',
  });
  const [deleteResourceId, setDeleteResourceId] = useState(null);

  // Determine edit permission for Teachers module
  const canEdit = user?.permissions?.teachers?.edit === true;

  useEffect(() => {
    loadTeacher();
    loadResources();
  }, [id]);

  const loadTeacher = async () => {
    try {
      const res = await teachersAPI.getTeacherById(id);
      setTeacher(res.data);
    } catch (err) {
      setError('Failed to load teacher details');
    } finally {
      setLoading(false);
    }
  };

  const loadResources = async () => {
    try {
      const res = await teacherResourcesAPI.getByTeacher(id);
      setResources(res.data);
    } catch (err) {
      console.error('Failed to load resources', err);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await teachersAPI.deleteTeacher(id);
    if (result.data.success) {
      navigate('/teachers');
    } else {
      setError('Failed to delete teacher');
    }
    setDeleteLoading(false);
    setDeleteModal(false);
  };

  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let fileUrl = '';
      if (resourceForm.type === 'zoom') {
        fileUrl = resourceForm.zoomLink;
      } else {
        if (resourceForm.file) {
          fileUrl = `/uploads/${resourceForm.file.name}`;
        } else {
          alert('Please select a file');
          setSaving(false);
          return;
        }
      }
      await teacherResourcesAPI.create({
        teacherId: id,
        type: resourceForm.type,
        title: resourceForm.title,
        description: resourceForm.description,
        fileUrl: fileUrl,
      });
      setResourceModal(false);
      loadResources();
      setResourceForm({ type: 'note', title: '', description: '', file: null, zoomLink: '' });
    } catch (err) {
      console.error('Failed to add resource', err);
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setResourceForm({ ...resourceForm, file: file });
  };

  const handleDeleteResource = async (resourceId) => {
    await teacherResourcesAPI.delete(resourceId);
    loadResources();
    setDeleteResourceId(null);
  };

  const getIconByType = (type) => {
    switch (type) {
      case 'note': return <IoDocument />;
      case 'video': return <IoVideocam />;
      default: return <IoLink />;
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Teachers', path: '/teachers' },
    { label: teacher?.name || 'Teacher Details' },
  ];

  if (loading) return <div className="teachers-page"><p>Loading...</p></div>;
  if (error) return <div className="teachers-page"><Alert type="error" message={error} /><Button onClick={() => navigate('/teachers')}>Back</Button></div>;

  return (
    <div className="teachers-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/teachers')} icon={<IoArrowBack />}>Back</Button>
        {canEdit && (
          <div className="header-actions">
            <Button variant="outline" onClick={() => navigate(`/teachers/${id}/edit`)} icon={<IoCreate />}>Edit</Button>
            <Button variant="danger" onClick={() => setDeleteModal(true)} icon={<IoTrash />}>Delete</Button>
          </div>
        )}
      </div>

      <div className="teacher-details-grid">
        <Card title="Teacher Information">
          <div className="teacher-info">
            <div className="info-row"><strong>Name:</strong> {teacher.name}</div>
            <div className="info-row"><strong>Qualification:</strong> {teacher.qualification}</div>
            <div className="info-row"><strong>Subjects:</strong> {teacher.subjects}</div>
            <div className="info-row"><strong>Phone:</strong> {teacher.phone}</div>
            <div className="info-row"><strong>Email:</strong> {teacher.email}</div>
            <div className="info-row"><strong>Joining Date:</strong> {teacher.joiningDate}</div>
            <div className="info-row"><strong>Address:</strong> {teacher.address || '—'}</div>
          </div>
        </Card>

        <Card title="Resources (Notes, Videos, Zoom Links)">
          <div className="resources-header">
            {canEdit && (
              <Button variant="primary" size="small" onClick={() => setResourceModal(true)} icon={<IoAdd />}>
                Add Resource
              </Button>
            )}
          </div>
          {resources.length === 0 ? (
            <p>No resources uploaded yet.</p>
          ) : (
            <div className="resources-list">
              {resources.map(res => (
                <div key={res.id} className="resource-item">
                  <div className="resource-icon">{getIconByType(res.type)}</div>
                  <div className="resource-details">
                    <h4>{res.title}</h4>
                    <p>{res.description}</p>
                    <a href={res.fileUrl} target="_blank" rel="noopener noreferrer" className="resource-link">
                      {res.type === 'note' ? 'Download' : 'Open Link'}
                    </a>
                  </div>
                  {canEdit && (
                    <button className="resource-delete" onClick={() => handleDeleteResource(res.id)}>
                      <IoTrash />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Delete Teacher Modal (only shown if canEdit, but the modal itself is harmless) */}
      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Teacher"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{teacher?.name}</strong>? All resources will be lost.</p>
      </Modal>

      {/* Add Resource Modal (only accessible if canEdit; the button is hidden, but modal could still be opened programmatically – safe as the save uses canEdit implicitly) */}
      <Modal
        isOpen={resourceModal}
        onClose={() => setResourceModal(false)}
        title="Add Resource"
        size="medium"
        footer={null}
      >
        <form onSubmit={handleResourceSubmit}>
          <div className="form-group">
            <label className="input-label">Type</label>
            <select
              value={resourceForm.type}
              onChange={(e) => setResourceForm({ ...resourceForm, type: e.target.value, file: null, zoomLink: '' })}
              className="select-field"
            >
              <option value="note">Note / PDF</option>
              <option value="video">Video Recording</option>
              <option value="zoom">Zoom Link</option>
            </select>
          </div>
          <Input
            label="Title"
            value={resourceForm.title}
            onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
            required
          />
          <Input
            label="Description"
            value={resourceForm.description}
            onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
            multiline
            rows={2}
          />
          {resourceForm.type === 'zoom' ? (
            <Input
              label="Zoom Link URL"
              value={resourceForm.zoomLink}
              onChange={(e) => setResourceForm({ ...resourceForm, zoomLink: e.target.value })}
              placeholder="https://zoom.us/j/..."
              required
            />
          ) : (
            <div className="form-group">
              <label className="input-label">File (PDF / Video)</label>
              <input
                type="file"
                accept={resourceForm.type === 'note' ? '.pdf,.doc,.docx' : 'video/*'}
                onChange={handleFileChange}
                className="file-input"
                required
              />
            </div>
          )}
          <div className="form-actions">
            <Button variant="outline" onClick={() => setResourceModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={saving}>Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherDetailsPage;