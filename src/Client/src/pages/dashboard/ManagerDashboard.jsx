import React from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Button, Typography, Spin } from 'antd';
import { Link } from 'react-router-dom';
import { useGetDashboardMetricsQuery, useGetLeaseAlertsQuery } from '../../store/api/dashboardApi';
import {
  ApartmentOutlined,
  UserOutlined,
  ToolOutlined,
  AlertOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const ManagerDashboard = () => {
  const { data: metrics, loading: metricsLoading } = useGetDashboardMetricsQuery();
  const { data: alerts, loading: alertsLoading } = useGetLeaseAlertsQuery();

  const alertColumns = [
    {
      title: 'Tenant',
      dataIndex: ['tenant', 'name'],
      key: 'tenant',
    },
    {
      title: 'Apartment',
      dataIndex: ['apartment', 'name'],
      key: 'apartment',
      render: (apartment) => apartment || 'N/A',
    },
    {
      title: 'Lease End',
      dataIndex: 'leaseEndDate',
      key: 'leaseEndDate',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Days Remaining',
      dataIndex: 'daysRemaining',
      key: 'daysRemaining',
      render: (days) => (
        <Tag color={days < 30 ? 'red' : days < 60 ? 'orange' : 'green'}>
          {days} days
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="link" size="small">
          <Link to={`/tenants/${record.tenant._id}`}>View</Link>
        </Button>
      ),
    },
  ];

  if (metricsLoading || alertsLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  return (
    <div>
      <Title level={2}>Manager Dashboard</Title>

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
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Tenants"
              value={metrics?.totalTenants || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Pending Maintenance"
              value={metrics?.openMaintenanceRequests || 0}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            title="Lease Expiration Alerts"
            extra={<Button type="link" size="small"><Link to="/tenants">View All</Link></Button>}
          >
            {alerts?.alerts && alerts.alerts.length > 0 ? (
              <Table
                dataSource={alerts.alerts}
                columns={alertColumns}
                rowKey="tenant._id"
                pagination={{ pageSize: 5 }}
                size="small"
              />
            ) : (
              <Text type="secondary">No upcoming lease expirations</Text>
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Quick Actions">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card
                  hoverable
                  type="inner"
                  style={{ textAlign: 'center' }}
                  bodyStyle={{ padding: 24 }}
                >
                  <ApartmentOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>
                    <Button type="primary" block>
                      <Link to="/apartments/new">Add Apartment</Link>
                    </Button>
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card
                  hoverable
                  type="inner"
                  style={{ textAlign: 'center' }}
                  bodyStyle={{ padding: 24 }}
                >
                  <UserOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>
                    <Button type="primary" block>
                      <Link to="/tenants/new">Add Tenant</Link>
                    </Button>
                  </div>
                </Card>
              </Col>
            </Row>
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
              <Col span={12}>
                <Card
                  hoverable
                  type="inner"
                  style={{ textAlign: 'center' }}
                  bodyStyle={{ padding: 24 }}
                >
                  <ToolOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>
                    <Button type="primary" block>
                      <Link to="/maintenance/new">New Request</Link>
                    </Button>
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card
                  hoverable
                  type="inner"
                  style={{ textAlign: 'center' }}
                  bodyStyle={{ padding: 24 }}
                >
                  <AlertOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>
                    <Button block>
                      <Link to="/maintenance">View Maintenance</Link>
                    </Button>
                  </div>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ManagerDashboard;