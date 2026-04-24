import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financeAPI } from '../../api/financeAPI';
import Table from '../../components/common/Table/Table';
import SearchBar from '../../components/common/SearchBar/SearchBar';
import Button from '../../components/common/Button/Button';
import Card from '../../components/common/Card/Card';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import Alert from '../../components/common/Alert/Alert';
import Modal from '../../components/common/Modal/Modal';
import { useTable } from '../../hooks/useTable';
import { useApi } from '../../hooks/useApi';
import { IoAdd, IoDownload } from 'react-icons/io5';
import './FinancePages.css';

const FinanceListPage = () => {
  const navigate = useNavigate();
  const table = useTable({ limit: 10 });
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [filters, setFilters] = useState({ type: '', paymentMethod: '' });

  const { loading, execute: fetchTransactions } = useApi(financeAPI.getAllTransactions);
  const { execute: deleteTransaction } = useApi(financeAPI.deleteTransaction);

  useEffect(() => {
    loadTransactions();
  }, [table.page, table.limit, table.search, filters]);

  const loadTransactions = async () => {
    const params = { ...table.getQueryParams(), ...filters };
    const result = await fetchTransactions(params);
    if (result.success) {
      setTransactions(result.data || []);
      setTotal(result.data?.length || 0);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleteLoading(true);
    const result = await deleteTransaction(deleteModal.id);
    if (result.success) {
      setSuccessMessage('Transaction deleted');
      setTimeout(() => setSuccessMessage(''), 3000);
      loadTransactions();
    }
    setDeleteModal(null);
    setDeleteLoading(false);
  };

  const handleExport = async () => {
    const params = { ...table.getQueryParams(), ...filters };
    const response = await financeAPI.exportTransactions(params, 'pdf');
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'finance_transactions.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const columns = [
    { key: 'date', title: 'Date', width: '100px', sortable: true },
    { key: 'description', title: 'Description', sortable: true },
    { key: 'category', title: 'Category' },
    {
      key: 'amount',
      title: 'Amount',
      render: (val, row) => (
        <span style={{ color: row.type === 'income' ? '#10b981' : '#ef4444' }}>
          {row.type === 'income' ? '+' : '-'} ₹{Math.abs(val).toLocaleString()}
        </span>
      )
    },
    {
      key: 'paymentMethod',
      title: 'Payment Method',
      render: (val) => (
        <span className={`payment-badge ${val === 'online' ? 'online' : 'offline'}`}>
          {val === 'online' ? 'Online' : 'Offline'}
        </span>
      )
    },
    { key: 'status', title: 'Status' },
    {
      key: 'actions',
      title: 'Actions',
      width: '100px',
      render: (_, row) => (
        <div className="action-buttons">
          <button className="action-btn edit-btn" onClick={() => navigate(`/finance/edit/${row.id}`)}>✏️</button>
          <button className="action-btn delete-btn" onClick={() => setDeleteModal({ id: row.id, name: row.description })}>🗑️</button>
        </div>
      )
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Finance' }
  ];

  return (
    <div className="finance-page">
      <Breadcrumb items={breadcrumbItems} />
      {successMessage && <Alert type="success" message={successMessage} autoClose />}
      <div className="page-header">
        <div><h1>Finance</h1><p>Manage income & expense transactions</p></div>
        <div className="header-actions">
          <Button variant="outline" onClick={handleExport} icon={<IoDownload />}>Export</Button>
          <Button variant="primary" onClick={() => navigate('/finance/add')} icon={<IoAdd />}>Add Transaction</Button>
        </div>
      </div>
      <div className="filters-row">
        <SearchBar onSearch={table.handleSearch} placeholder="Search description..." />
        <select value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})} className="filter-select">
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filters.paymentMethod} onChange={(e) => setFilters({...filters, paymentMethod: e.target.value})} className="filter-select">
          <option value="">All Payment Methods</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
        </select>
      </div>
      <Card>
        <Table
          columns={columns}
          data={transactions}
          loading={loading}
          onRowClick={(row) => navigate(`/finance/${row.id}`)}
        />
        <div className="pagination-section">
          <div className="pagination-info">
            Showing {transactions.length} of {total} transactions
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
              disabled={transactions.length < table.limit}
              onClick={() => table.handlePageChange(table.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Transaction"
        size="small"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteLoading}>Delete</Button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteModal?.name}</strong>?</p>
      </Modal>
    </div>
  );
};

export default FinanceListPage;