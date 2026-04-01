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
  Space,
} from 'antd';
import {
  useGetMaintenanceRequestQuery,
  useDeleteMaintenanceRequestMutation,
} from '../../store/api/maintenanceApi';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';

const { Title } = Typography;

const MaintenanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: request, isLoading, error } = useGetMaintenanceRequestQuery(id);
  const [deleteRequest, { loading: deleteLoading }] = useDeleteMaintenanceRequestMutation();

  useEffect(() => {
    if (error) {
      message.error(error?.data?.message || 'Failed to load maintenance request');
    }
  }, [error]);

  const handleDelete = async () => {
    try {
      await deleteRequest(id).unwrap();
      message.success('Maintenance request deleted');
      navigate('/maintenance');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete request');
    }
  };

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  if (!request) {
    return (
      <Card>
        <Title level={3}>Request not found</Title>
        <Button onClick={() => navigate('/maintenance')}>Back to Maintenance</Button>
      </Card>
    );
  }

  const statusColors = {
    open: 'red',
    in_progress: 'blue',
    resolved: 'green',
    closed: 'default',
  };

  const priorityColors = {
    low: 'green',
    medium: 'blue',
    high: 'orange',
    urgent: 'red',
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/maintenance')}>
          Back to Maintenance
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={16}>
          <Card
            title={request.title}
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/maintenance/${id}/edit`)}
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
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Apartment">
                {request.apartment?.name || 'N/A'}
                {request.apartment && (
                  <div style={{ fontSize: 12, color: '#888' }}>
                    {request.apartment.address}, {request.apartment.city}
                  </div>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Priority">
                <Tag color={priorityColors[request.priority]}>
                  {request.priority.toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={statusColors[request.status]}>
                  {request.status.replace('_', ' ').toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Description">
                {request.description}
              </Descriptions.Item>
              {request.assignedTo && (
                <Descriptions.Item label="Assigned To">
                  {request.assignedTo.firstName} {request.assignedTo.lastName}
                  <br />
                  <a href={`mailto:${request.assignedTo.email}`}>{request.assignedTo.email}</a>
                </Descriptions.Item>
              )}
              {request.completedAt && (
                <Descriptions.Item label="Completed At">
                  {new Date(request.completedAt).toLocaleString()}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Created">
                {new Date(request.createdAt).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(request.updatedAt).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Activity Timeline">
            <Timeline>
              <Timeline.Item color="blue" label={new Date(request.createdAt).toLocaleString()}>
                Request created
              </Timeline.Item>
              {request.status !== 'open' && (
                <Timeline.Item
                  color="orange"
                  label={new Date(request.updatedAt).toLocaleString()}
                >
                  Status changed to {request.status.replace('_', ' ')}
                </Timeline.Item>
              )}
              {request.completedAt && (
                <Timeline.Item color="green" label={new Date(request.completedAt).toLocaleString()}>
                  Request completed
                </Timeline.Item>
              )}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MaintenanceDetail;