import React, { useState, useEffect } from 'react';
import { scheduleAPI } from '../../api/schedule';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import { IoAdd, IoCreate, IoTrash } from 'react-icons/io5';
import './SchedulePages.css';

const SchedulePage = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    time: '',
    kurs: '',
    course: '',
    room: '',
    teacher: '',
    status: 'Geplant'
  });
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadSchedule();
  }, [selectedDate]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const response = await scheduleAPI.getScheduleByDate(selectedDate);
      setSchedule(response.data);
    } catch (error) {
      console.error('Failed to load schedule', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        time: item.time,
        kurs: item.kurs,
        course: item.course,
        room: item.room,
        teacher: item.teacher,
        status: item.status,
      });
    } else {
      setEditingItem(null);
      setFormData({
        time: '',
        kurs: '',
        course: '',
        room: '',
        teacher: '',
        status: 'Geplant',
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, date: selectedDate };
      if (editingItem) {
        await scheduleAPI.updateSchedule(editingItem.id, payload);
        setSuccessMessage('Schedule updated');
      } else {
        await scheduleAPI.createSchedule(payload);
        setSuccessMessage('Schedule added');
      }
      setTimeout(() => setSuccessMessage(''), 3000);
      handleCloseModal();
      loadSchedule();
    } catch (error) {
      console.error('Save failed', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      await scheduleAPI.deleteSchedule(id);
      loadSchedule();
    }
  };

  const columns = [
    { key: 'time', title: 'Time' },
    { key: 'kurs', title: 'Course Name' },
    { key: 'course', title: 'Course Code' },
    { key: 'room', title: 'Room' },
    { key: 'teacher', title: 'Teacher' },
    { key: 'status', title: 'Status' },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn edit-btn" onClick={() => handleOpenModal(row)} title="Edit">
            <IoCreate />
          </button>
          <button className="action-btn delete-btn" onClick={() => handleDelete(row.id)} title="Delete">
            <IoTrash />
          </button>
        </div>
      ),
    },
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Schedule' },
  ];

  return (
    <div className="schedule-page">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header">
        <div>
          <h1>My Schedule</h1>
          <p>Manage your daily timetable</p>
        </div>
        <div className="header-actions">
          <div className="date-picker">
            <label>Date: </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="date-input"
            />
          </div>
          <Button variant="primary" onClick={() => handleOpenModal()} icon={<IoAdd />}>
            Add Class
          </Button>
        </div>
      </div>
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <Card title={`Schedule for ${selectedDate}`}>
        <Table columns={columns} data={schedule} loading={loading} emptyMessage="No classes scheduled" />
      </Card>

      <Modal isOpen={modalOpen} onClose={handleCloseModal} title={editingItem ? 'Edit Class' : 'Add Class'} size="medium">
        <form onSubmit={handleSubmit}>
          <Input label="Time" name="time" value={formData.time} onChange={handleChange} required />
          <Input label="Course Name" name="kurs" value={formData.kurs} onChange={handleChange} required />
          <Input label="Course Code" name="course" value={formData.course} onChange={handleChange} required />
          <Input label="Room" name="room" value={formData.room} onChange={handleChange} required />
          <Input label="Teacher" name="teacher" value={formData.teacher} onChange={handleChange} required />
          <div className="form-group">
            <label className="input-label">Status</label>
            <select name="status" value={formData.status} onChange={handleChange} className="select-field">
              <option value="Läuft">Läuft (Running)</option>
              <option value="Geplant">Geplant (Planned)</option>
              <option value="Abgesagt">Abgesagt (Cancelled)</option>
            </select>
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary">Save</Button>
            <Button type="button" variant="outline" onClick={handleCloseModal}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SchedulePage;