import React, { useState, useEffect } from 'react';
import { instituteAPI } from '../../api/instituteAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Table from '../../components/common/Table/Table';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import './InstitutePages.css';

const HolidaySchedulePage = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ name: '', date: '' });

  useEffect(() => {
    loadHolidays();
  }, []);

  const loadHolidays = async () => {
    try {
      const res = await instituteAPI.getHolidaySchedule();
      setHolidays(res.data);
    } catch (err) {
      console.error('Failed to load holidays');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    const updated = [...holidays, { ...newHoliday, id: Date.now() }];
    await instituteAPI.updateHolidaySchedule(updated);
    setHolidays(updated);
    setNewHoliday({ name: '', date: '' });
  };

  const handleDelete = async (id) => {
    const updated = holidays.filter(h => h.id !== id);
    await instituteAPI.updateHolidaySchedule(updated);
    setHolidays(updated);
  };

  const columns = [
    { key: 'name', title: 'Holiday Name' },
    { key: 'date', title: 'Date', width: '120px' },
    { key: 'actions', title: '', width: '60px', render: (_, row) => <button onClick={() => handleDelete(row.id)}>🗑️</button> }
  ];

  return (
    <div className="institute-page">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Holiday Schedule' }]} />
      <h1>Holiday Schedule</h1>
      <Card>
        <div className="add-holiday">
          <input placeholder="Holiday name" value={newHoliday.name} onChange={e => setNewHoliday({ ...newHoliday, name: e.target.value })} />
          <input type="date" value={newHoliday.date} onChange={e => setNewHoliday({ ...newHoliday, date: e.target.value })} />
          <Button onClick={handleAdd}>Add</Button>
        </div>
        <Table columns={columns} data={holidays} />
      </Card>
    </div>
  );
};

export default HolidaySchedulePage;