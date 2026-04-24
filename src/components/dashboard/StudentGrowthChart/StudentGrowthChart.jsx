import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import Card from '../../common/Card/Card';
import './StudentGrowthChart.css';

const StudentGrowthChart = ({ data, title = 'Student Growth' }) => {
  if (!data || data.length === 0) {
    return (
      <Card title={title} className="student-growth-chart-card">
        <div className="chart-container no-data">
          <p>No student growth data available</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title={title} className="student-growth-chart-card">
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="students"
              stroke="var(--primary-color, #3b82f6)"
              name="Total Students"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="newStudents"
              stroke="var(--secondary-color, #10b981)"
              name="New Students"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default StudentGrowthChart;