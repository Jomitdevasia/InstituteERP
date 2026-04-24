import React, { useState, useEffect } from 'react';
import { feeManagementAPI } from '../../api/feeManagementAPI';
import Card from '../../components/common/Card/Card';
import Table from '../../components/common/Table/Table';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import Input from '../../components/common/Input/Input';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import { IoCash, IoEye, IoLogoWhatsapp, IoMail } from 'react-icons/io5';
import './FeesPages.css';

const StudentFeesPage = () => {
  const [feeRecords, setFeeRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFee, setSelectedFee] = useState(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadFees();
    loadSummary();
  }, []);

  const loadFees = async () => {
    try {
      const res = await feeManagementAPI.getAllFees();
      setFeeRecords(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const res = await feeManagementAPI.getFeeSummary();
      setSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const openPaymentModal = (fee) => {
    setSelectedFee(fee);
    setPaymentAmount('');
    setPaymentMethod('cash');
    setReferenceNumber('');
    setPaymentModal(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    try {
      await feeManagementAPI.recordPayment({
        studentId: selectedFee.studentId,
        courseId: selectedFee.courseId,
        amount: parseFloat(paymentAmount),
        paymentMethod,
        referenceNumber,
        date: new Date().toISOString().split('T')[0],
      });
      setSuccess(`Payment of ₹${paymentAmount} recorded for ${selectedFee.studentName}`);
      setTimeout(() => setSuccess(''), 3000);
      setPaymentModal(false);
      loadFees();
      loadSummary();
    } catch (err) {
      setError('Payment failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Helper to send reminder or confirmation
  const sendReminder = (fee, type) => {
    const outstanding = fee.totalFee - fee.paidAmount;
    let message = '';
    if (fee.status === 'paid') {
      message = `✅ Payment received: ₹${fee.paidAmount.toLocaleString()} has been received.`;
    } else {
      message = `⚠️ Amount ₹${outstanding.toLocaleString()} needs to be paid before ${fee.dueDate}.`;
    }
    if (type === 'whatsapp') {
      alert(`📱 WhatsApp:\n${message}`);
    } else {
      alert(`📧 Email:\n${message}`);
    }
  };

  const columns = [
    { key: 'studentName', title: 'Student' },
    { key: 'courseName', title: 'Course' },
    { key: 'totalFee', title: 'Total Fee (₹)', render: (val) => `₹${val.toLocaleString()}` },
    { key: 'paidAmount', title: 'Paid (₹)', render: (val) => `₹${val.toLocaleString()}` },
    { key: 'dueDate', title: 'Due Date' },
    {
      key: 'status',
      title: 'Status',
      render: (status) => (
        <span className={`fee-status ${status}`}>
          {status === 'paid' ? 'Paid' : status === 'partial' ? 'Partial' : 'Unpaid'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="action-buttons">
          {/* WhatsApp button for all rows */}
          <button
            className="action-btn whatsapp-btn"
            onClick={() => sendReminder(row, 'whatsapp')}
            title="Send WhatsApp Message"
          >
            <IoLogoWhatsapp />
          </button>
          {/* Email button for all rows */}
          <button
            className="action-btn email-btn"
            onClick={() => sendReminder(row, 'email')}
            title="Send Email"
          >
            <IoMail />
          </button>
          {/* Pay button – only if not paid */}
          {row.status !== 'paid' && (
            <button className="action-btn pay-btn" onClick={() => openPaymentModal(row)}>
              <IoCash /> Pay
            </button>
          )}
          <button className="action-btn view-btn" onClick={() => alert('Payment history coming soon')}>
            <IoEye />
          </button>
        </div>
      ),
    },
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Student Fees' },
  ];

  return (
    <div className="fees-page">
      <Breadcrumb items={breadcrumbItems} />
      {success && <Alert type="success" message={success} autoClose />}
      {error && <Alert type="error" message={error} autoClose />}
      <div className="page-header">
        <div>
          <h1>Student Fees Management</h1>
          <p>Track outstanding fees, due dates, and record payments</p>
        </div>
      </div>
      {summary && (
        <div className="fee-summary">
          <Card>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-label">Total Collected</span>
                <span className="stat-value">₹{summary.totalCollected.toLocaleString()}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Outstanding</span>
                <span className="stat-value">₹{summary.totalOutstanding.toLocaleString()}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Paid</span>
                <span className="stat-value">{summary.paidCount}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Partial</span>
                <span className="stat-value">{summary.partialCount}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Unpaid</span>
                <span className="stat-value">{summary.unpaidCount}</span>
              </div>
            </div>
          </Card>
        </div>
      )}
      <Card>
        <Table columns={columns} data={feeRecords} loading={loading} />
      </Card>

      {/* Payment Modal */}
      <Modal isOpen={paymentModal} onClose={() => setPaymentModal(false)} title="Record Fee Payment" size="medium">
        <form onSubmit={handlePaymentSubmit}>
          <p><strong>Student:</strong> {selectedFee?.studentName}</p>
          <p><strong>Course:</strong> {selectedFee?.courseName}</p>
          <p><strong>Total Fee:</strong> ₹{selectedFee?.totalFee?.toLocaleString()}</p>
          <p><strong>Already Paid:</strong> ₹{selectedFee?.paidAmount?.toLocaleString()}</p>
          <p><strong>Outstanding:</strong> ₹{(selectedFee?.totalFee - selectedFee?.paidAmount)?.toLocaleString()}</p>
          <Input
            label="Payment Amount (₹)"
            type="number"
            step="0.01"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            required
          />
          <div className="form-group">
            <label className="input-label">Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="select-field">
              <option value="cash">Cash</option>
              <option value="online">Online</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>
          <Input
            label="Reference Number (Optional)"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder="Cheque no, transaction ID"
          />
          <div className="form-actions">
            <Button type="submit" variant="primary">Record Payment</Button>
            <Button type="button" variant="outline" onClick={() => setPaymentModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentFeesPage;