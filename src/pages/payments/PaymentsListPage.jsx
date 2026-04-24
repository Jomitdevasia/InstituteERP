import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentsAPI } from '../../api/payments';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDownload, IoPieChart } from 'react-icons/io5';
import './PaymentsPages.css';

const PaymentsListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [payments, setPayments] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [successMessage, setSuccessMessage] = useState('');

  const { data, loading, execute: fetchPayments } = useApi(paymentsAPI.getAllPayments);

  useEffect(() => {
    loadPayments();
  }, [table.page, table.limit, table.search]);

  const loadPayments = async () => {
    const params = table.getQueryParams();
    const result = await fetchPayments(params);
    if (result.success) {
      setPayments(result.data.payments || []);
      setTotal(result.data.total || 0);
      setTotalAmount(result.data.totalAmount || 0);
    }
  };

  const handleExport = async () => {
    try {
      const params = table.getQueryParams();
      const response = await paymentsAPI.exportPayments(params, 'pdf');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'payments.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const columns = [
    { key: 'date', title: 'Date', width: '100px' },
    { key: 'studentName', title: 'Student', sortable: true },
    { key: 'amount', title: 'Amount', width: '100px', render: (amount) => `₹${amount.toLocaleString()}` },
    { key: 'paymentMethod', title: 'Method', width: '120px' },
    { key: 'courseName', title: 'Course', width: '120px' },
    { key: 'receiptNumber', title: 'Receipt #', width: '120px' }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Payments' }
  ];

  return (
    <div className="payments-page">
      <Breadcrumb items={breadcrumbItems} />
      
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      
      <div className="page-header">
        <div>
          <h1>Payments</h1>
          <p>Manage and track student fee payments</p>
        </div>
        <div className="header-actions">
          <Button 
            variant="outline" 
            onClick={() => navigate('/payments/reports')}
            icon={<IoPieChart />}
          >
            Reports
          </Button>
          <Button 
            variant="outline" 
            onClick={handleExport}
            icon={<IoDownload />}
          >
            Export
          </Button>
          <Button 
            variant="primary" 
            onClick={() => navigate('/payments/add')}
            icon={<IoAdd />}
          >
            Add Payment
          </Button>
        </div>
      </div>

      <div className="payments-summary">
        <Card>
          <div className="summary-stats">
            <div className="summary-stat">
              <span className="stat-label">Total Payments</span>
              <span className="stat-value">₹{totalAmount.toLocaleString()}</span>
            </div>
            <div className="summary-stat">
              <span className="stat-label">Number of Payments</span>
              <span className="stat-value">{total}</span>
            </div>
            <div className="summary-stat">
              <span className="stat-label">Average Payment</span>
              <span className="stat-value">₹{total > 0 ? (totalAmount / total).toFixed(2) : 0}</span>
            </div>
          </div>
        </Card>
      </div>
      
      <Card>
        <div className="filters-section">
          <SearchBar 
            onSearch={table.handleSearch}
            placeholder="Search by student name, receipt number..."
          />
        </div>
        
        <Table
          columns={columns}
          data={payments}
          loading={loading}
          onSort={table.handleSort}
          sortBy={table.sortBy}
          sortOrder={table.sortOrder}
          onRowClick={(row) => navigate(`/payments/${row.id}`)}
        />
        
        <div className="pagination-section">
          <div className="pagination-info">
            Showing {payments.length} of {total} payments
          </div>
          <div className="pagination-controls">
            <Button
              variant="outline"
              size="small"
              disabled={table.page === 1}
              onClick={() => table.handlePageChange(table.page - 1)}
            >
              Previous
            </Button>
            <span className="page-number">Page {table.page}</span>
            <Button
              variant="outline"
              size="small"
              disabled={payments.length < table.limit}
              onClick={() => table.handlePageChange(table.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PaymentsListPage;