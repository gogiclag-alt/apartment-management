import React from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Typography, Spin, Button } from 'antd';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetMaintenanceRequestsQuery } from '../../store/api/maintenanceApi';
import { HomeOutlined, ToolOutlined, FileOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const TenantDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { data: maintenanceRequests, loading: maintenanceLoading } = useGetMaintenanceRequestsQuery({
    tenant: user?._id,
    limit: 5,
  });

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => {
        const colors = {
          low: 'green',
          medium: 'blue',
          high: 'orange',
          urgent: 'red',
        };
        return <Tag color={colors[priority]}>{priority.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag>{status.replace('_', ' ').toUpperCase()}</Tag>,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="link" size="small">
          <Link to={`/maintenance/${record._id}`}>View</Link>
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Title level={2}>Tenant Dashboard</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="My Apartment"
              value={1}
              prefix={<HomeOutlined />}
              suffix={<Text type="secondary">Active</Text>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Maintenance Requests"
              value={maintenanceRequests?.total || 0}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Lease Document"
              value={1}
              prefix={<FileOutlined />}
              suffix={<Button type="link" size="small">View</Button>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            title="My Apartment"
            extra={<Button type="link" size="small"><Link to="/apartments">View Details</Link></Button>}
          >
            {/* This would come from the apartment data */}
            <div>
              <Title level={4}>Apartment Details</Title>
              <p><strong>Address:</strong> Loading...</p>
              <p><strong>Size:</strong> Loading...</p>
              <p><strong>Rent:</strong> Loading...</p>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title="My Maintenance Requests"
            extra={<Button type="link" size="small"><Link to="/maintenance/new">New Request</Link></Button>}
          >
            {maintenanceLoading ? (
              <Spin />
            ) : maintenanceRequests?.requests?.length > 0 ? (
              <Table
                dataSource={maintenanceRequests.requests}
                columns={columns}
                rowKey="_id"
                pagination={false}
                size="small"
              />
            ) : (
              <Text type="secondary">No maintenance requests</Text>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TenantDashboard;