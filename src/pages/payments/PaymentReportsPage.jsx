import React, { useState, useEffect } from 'react';
import { paymentsAPI } from '../../api/payments';
import Card from '../../components/common/Card/Card';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Breadcrumb from '../../components/common/Breadcrumb/Breadcrumb';
import FeeChart from '../../components/dashboard/FeeChart/FeeChart';
import { IoDownload, IoPrint } from 'react-icons/io5';
import './PaymentsPages.css';

const PaymentReportsPage = () => {
  const [reportType, setReportType] = useState('monthly');
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadReport();
  }, [reportType, year]);

  const loadReport = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await paymentsAPI.getPaymentReports(reportType, { year });
      setData(response.data.chartData || []);
      setSummary(response.data.summary);
    } catch (err) {
      setError('Failed to load payment report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const response = await paymentsAPI.exportPayments({ type: reportType, year }, format);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payment_report_${reportType}_${year}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Payments', path: '/payments' },
    { label: 'Reports' }
  ];

  return (
    <div className="payments-page">
      <Breadcrumb items={breadcrumbItems} />
      
      <div className="page-header">
        <div>
          <h1>Payment Reports</h1>
          <p>View and export fee collection reports</p>
        </div>
        <div className="header-actions">
          <Button 
            variant="outline" 
            onClick={handlePrint}
            icon={<IoPrint />}
          >
            Print
          </Button>
          <Button 
            variant="outline" 
            onClick={() => handleExport('pdf')}
            icon={<IoDownload />}
          >
            Export PDF
          </Button>
          <Button 
            variant="outline" 
            onClick={() => handleExport('xlsx')}
            icon={<IoDownload />}
          >
            Export Excel
          </Button>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="report-filters">
        <Card>
          <div className="filter-group">
            <label>Report Type:</label>
            <select 
              value={reportType} 
              onChange={(e) => setReportType(e.target.value)}
              className="select-field"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>

            <label>Year:</label>
            <select 
              value={year} 
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="select-field"
            >
              {[2026, 2025, 2024, 2023, 2022].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            <Button variant="primary" onClick={loadReport} isLoading={loading}>
              Generate Report
            </Button>
          </div>
        </Card>
      </div>

      {summary && (
        <div className="report-summary">
          <Card>
            <h3>Report Summary</h3>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-label">Total Payments</span>
                <span className="stat-value">₹{summary.totalAmount?.toLocaleString() || 0}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Number of Payments</span>
                <span className="stat-value">{summary.totalCount || 0}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Average Payment</span>
                <span className="stat-value">₹{summary.averageAmount?.toFixed(2) || 0}</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Most Common Method</span>
                <span className="stat-value">{summary.mostCommonMethod || 'N/A'}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      <FeeChart 
        data={data} 
        type={reportType === 'yearly' ? 'bar' : 'line'}
        title={`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Payment Report - ${year}`}
      />

      {summary?.paymentsByMethod && (
        <FeeChart 
          data={summary.paymentsByMethod} 
          type="pie"
          title="Payments by Method"
        />
      )}
    </div>
  );
};

export default PaymentReportsPage;