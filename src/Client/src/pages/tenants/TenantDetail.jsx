import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Tag,
  Button,
  Descriptions,
  Timeline,
  Spin,
  message,
  Avatar,
  Space,
} from 'antd';
import {
  useGetTenantQuery,
  useDeleteTenantMutation,
} from '../../store/api/tenantApi';
import { useGetMaintenanceRequestsQuery } from '../../store/api/maintenanceApi';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const TenantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: tenant, isLoading: tenantLoading, error: tenantError } = useGetTenantQuery(id);
  const { data: maintenanceData } = useGetMaintenanceRequestsQuery({ tenant: id, limit: 5 });
  const [deleteTenant, { loading: deleteLoading }] = useDeleteTenantMutation();

  useEffect(() => {
    if (tenantError) {
      message.error(tenantError?.data?.message || 'Failed to load tenant');
    }
  }, [tenantError]);

  const handleDelete = async () => {
    try {
      await deleteTenant(id).unwrap();
      message.success('Tenant deleted successfully');
      navigate('/tenants');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete tenant');
    }
  };

  if (tenantLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  if (!tenant) {
    return (
      <Card>
        <Title level={3}>Tenant not found</Title>
        <Button onClick={() => navigate('/tenants')}>Back to Tenants</Button>
      </Card>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/tenants')}>
          Back to Tenants
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card
            title="Tenant Information"
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/tenants/${id}/edit`)}
                >
                  Edit
                </Button>
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleDelete}
                  loading={deleteLoading}
                >
                  Delete
                </Button>
              </Space>
            }
          >
            <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 24 }}>
              <Col>
                <Avatar
                  size={80}
                  style={{ backgroundColor: '#1890ff' }}
                  icon={<span>{tenant.firstName[0]}{tenant.lastName[0]}</span>}
                >
                  {tenant.firstName[0]}{tenant.lastName[0]}
                </Avatar>
              </Col>
              <Col>
                <Title level={4} style={{ margin: 0 }}>
                  {tenant.firstName} {tenant.lastName}
                </Title>
                <Tag color={tenant.status === 'active' ? 'green' : 'default'}>
                  {tenant.status.toUpperCase()}
                </Tag>
              </Col>
            </Row>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="Email">
                <Space>
                  <MailOutlined />
                  <a href={`mailto:${tenant.email}`}>{tenant.email}</a>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Phone">
                <Space>
                  <PhoneOutlined />
                  <a href={`tel:${tenant.phone}`}>{tenant.phone}</a>
                </Space>
              </Descriptions.Item>
              {tenant.apartment && (
                <Descriptions.Item label="Apartment">
                  <Button
                    type="link"
                    onClick={() => navigate(`/apartments/${tenant.apartment._id}`)}
                    style={{ padding: 0 }}
                  >
                    {tenant.apartment.name} - {tenant.apartment.address}, {tenant.apartment.city}
                  </Button>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Lease Start">
                {new Date(tenant.leaseStartDate).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="Lease End">
                {new Date(tenant.leaseEndDate).toLocaleDateString()}
              </Descriptions.Item>
              {tenant.emergencyContact && (
                <Descriptions.Item label="Emergency Contact">
                  {tenant.emergencyContact}
                </Descriptions.Item>
              )}
              {tenant.notes && (
                <Descriptions.Item label="Notes">
                  {tenant.notes}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="Recent Maintenance Requests" style={{ height: '100%' }}>
            {maintenanceData?.requests?.length > 0 ? (
              <Timeline>
                {maintenanceData.requests.map((request) => (
                  <Timeline.Item key={request._id} color={
                    request.priority === 'urgent' ? 'red' :
                    request.priority === 'high' ? 'orange' :
                    request.priority === 'medium' ? 'blue' : 'green'
                  }>
                    <p>
                      <strong>{request.title}</strong>
                    </p>
                    <p>{request.description.substring(0, 100)}...</p>
                    <Tag color={request.status === 'open' ? 'red' : request.status === 'in_progress' ? 'blue' : 'green'}>
                      {request.status.replace('_', ' ')}
                    </Tag>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => navigate(`/maintenance/${request._id}`)}
                    >
                      View
                    </Button>
                  </Timeline.Item>
                ))}
              </Timeline>
            ) : (
              <Text type="secondary">No maintenance requests</Text>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TenantDetail;