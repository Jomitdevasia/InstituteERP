import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeAPI } from '../../api/financeAPI';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import './FinancePages.css';

const AddTransactionPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    type: 'income',
    category: '',
    paymentMethod: 'offline',
    paymentGateway: '',
    transactionId: '',
    status: 'completed',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const amount = formData.type === 'expense' ? -Math.abs(formData.amount) : Math.abs(formData.amount);
      const payload = { ...formData, amount };
      await financeAPI.createTransaction(payload);
      navigate('/finance');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="finance-page">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Finance', path: '/finance' }, { label: 'Add Transaction' }]} />
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/finance')} icon={<IoArrowBack />}>Back</Button>
        <h1>Add Transaction</h1>
      </div>
      {error && <Alert type="error" message={error} />}
      <Card>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <Input label="Date" name="date" type="date" value={formData.date} onChange={handleChange} required />
            <div className="form-group">
              <label className="input-label">Type</label>
              <select name="type" value={formData.type} onChange={handleChange} className="select-field">
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
          </div>
          <Input label="Description" name="description" value={formData.description} onChange={handleChange} required />
          <Input label="Amount (₹)" name="amount" type="number" step="0.01" value={formData.amount} onChange={handleChange} required />
          <Input label="Category" name="category" value={formData.category} onChange={handleChange} required />
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Payment Method</label>
              <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="select-field">
                <option value="offline">Offline (Cash/Check)</option>
                <option value="online">Online (Card/Transfer)</option>
              </select>
            </div>
            {formData.paymentMethod === 'online' && (
              <>
                <Input label="Payment Gateway" name="paymentGateway" value={formData.paymentGateway} onChange={handleChange} placeholder="e.g., PayPal, Stripe" />
                <Input label="Transaction ID" name="transactionId" value={formData.transactionId} onChange={handleChange} placeholder="TX123456" />
              </>
            )}
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" isLoading={loading}>Save Transaction</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/finance')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddTransactionPage;