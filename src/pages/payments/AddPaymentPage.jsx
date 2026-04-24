import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentsAPI } from '../../api/payments';
import { studentsAPI } from '../../api/students';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './PaymentsPages.css';

const AddPaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const studentIdParam = searchParams.get('studentId');
  
  const [formData, setFormData] = useState({
    studentId: studentIdParam || '',
    amount: '',
    paymentMethod: 'cash',
    date: new Date().toISOString().split('T')[0],
    receiptNumber: '',
    notes: '',
    courseId: '' // optional: associate payment with a specific course
  });
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [studentsRes, coursesRes, methodsRes] = await Promise.all([
        studentsAPI.getAllStudents({ limit: 100 }),
        coursesAPI.getAllCourses({ limit: 100 }),
        paymentsAPI.getPaymentMethods()
      ]);
      setStudents(studentsRes.data.students || []);
      setCourses(coursesRes.data.courses || []);
      setPaymentMethods(methodsRes.data || ['cash', 'card', 'online', 'bank_transfer']);
    } catch (err) {
      console.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await paymentsAPI.createPayment(formData);
      navigate(`/payments/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Payments', path: '/payments' },
    { label: 'Add Payment' }
  ];

  return (
    <div className="payments-page">
      <Breadcrumb items={breadcrumbItems} />
      
      <div className="page-header">
        <Button 
          variant="outline" 
          onClick={() => navigate('/payments')}
          icon={<IoArrowBack />}
        >
          Back to Payments
        </Button>
        <h1>Record New Payment</h1>
      </div>

      {error && <Alert type="error" message={error} />}

      <Card>
        <form onSubmit={handleSubmit} className="payment-form">
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Student</label>
              <select 
                name="studentId" 
                value={formData.studentId} 
                onChange={handleChange}
                className="select-field"
                required
              >
                <option value="">Select a student</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.studentId})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Amount (₹)"
              name="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Course (Optional)</label>
              <select 
                name="courseId" 
                value={formData.courseId} 
                onChange={handleChange}
                className="select-field"
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="input-label">Payment Method</label>
              <select 
                name="paymentMethod" 
                value={formData.paymentMethod} 
                onChange={handleChange}
                className="select-field"
                required
              >
                {paymentMethods.map(method => (
                  <option key={method} value={method}>
                    {method.charAt(0).toUpperCase() + method.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <Input
              label="Receipt Number"
              name="receiptNumber"
              value={formData.receiptNumber}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>

          <Input
            label="Notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Additional notes (optional)"
            multiline
            rows={3}
          />

          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>
              Record Payment
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/payments')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddPaymentPage;