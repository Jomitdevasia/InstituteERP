import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registrationAPI } from '../../api/registration';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import { IoBusiness } from 'react-icons/io5';
import './RegistrationPages.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    courseInterest: '',
    message: ''
  });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    registrationAPI.getAvailableCourses()
      .then(res => setCourses(res.data || []))
      .catch(err => console.error('Failed to load courses', err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await registrationAPI.submitInquiry(formData);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="registration-page">
        <div className="registration-container">
          <Card>
            <div className="success-message">
              <h2>Thank You!</h2>
              <p>Your inquiry has been submitted. We will contact you soon.</p>
              <Button variant="primary" onClick={() => navigate('/')}>Go to Home</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="registration-page">
      <div className="registration-container">
        <Card title="Register for Courses" className="registration-card">
          <p className="registration-subtitle">Fill out the form below to express your interest in our language courses.</p>
          {error && <Alert type="error" message={error} />}
          <form onSubmit={handleSubmit} className="registration-form">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <div className="form-group">
              <label className="input-label">Course Interested In</label>
              <select
                name="courseInterest"
                value={formData.courseInterest}
                onChange={handleChange}
                className="select-field"
                required
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.name}>{course.name}</option>
                ))}
              </select>
            </div>
            <Input
              label="Additional Message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              multiline
              rows={4}
              placeholder="Any questions or preferred batch timings?"
            />
            <Button type="submit" variant="primary" isLoading={loading} fullWidth>
              Submit Inquiry
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;