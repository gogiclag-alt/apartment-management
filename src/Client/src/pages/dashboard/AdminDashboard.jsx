import React from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Typography, Spin } from 'antd';
import { useGetDashboardMetricsQuery, useGetSystemLogsQuery } from '../../store/api/dashboardApi';
import {
  ApartmentOutlined,
  UserOutlined,
  ToolOutlined,
  DollarOutlined,
} from '@ant-design/icons';

const { Title } = Typography;

const AdminDashboard = () => {
  const { data: metrics, loading: metricsLoading } = useGetDashboardMetricsQuery();
  const { data: logs, loading: logsLoading } = useGetSystemLogsQuery({ limit: 10 });

  const logColumns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      render: (level) => {
        const color = level === 'error' ? 'red' : level === 'warning' ? 'orange' : 'green';
        return <Tag color={color}>{level.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
    },
  ];

  if (metricsLoading || logsLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  return (
    <div>
      <Title level={2}>Admin Dashboard</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Apartments"
              value={metrics?.totalApartments || 0}
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Occupancy Rate"
              value={metrics?.occupancyRate || 0}
              precision={1}
              suffix="%"
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Tenants"
              value={metrics?.totalTenants || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Estimated Revenue"
              value={metrics?.estimatedRevenue || 0}
              precision={2}
              prefix={<DollarOutlined />}
              suffix="/month"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="Recent System Logs" style={{ height: '100%' }}>
            <Table
              dataSource={logs?.logs || []}
              columns={logColumns}
              rowKey="_id"
              pagination={false}
              size="small"
              scroll={{ y: 300 }}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Quick Stats" style={{ height: '100%' }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card type="inner">
                  <Statistic
                    title="Maintenance Requests"
                    value={metrics?.openMaintenanceRequests || 0}
                    prefix={<ToolOutlined />}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card type="inner">
                  <Statistic
                    title="Total Users"
                    value={metrics?.totalUsers || 0}
                    prefix={<UserOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;