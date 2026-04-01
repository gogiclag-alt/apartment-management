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
  Spin,
  message,
  Avatar,
  Space,
} from 'antd';
import {
  useGetUserQuery,
  useDeleteUserMutation,
} from '../../store/api/userApi';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

const { Title } = Typography;

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user, isLoading, error } = useGetUserQuery(id);
  const [deleteUser, { loading: deleteLoading }] = useDeleteUserMutation();

  useEffect(() => {
    if (error) {
      message.error(error?.data?.message || 'Failed to load user');
    }
  }, [error]);

  const handleDelete = async () => {
    try {
      await deleteUser(id).unwrap();
      message.success('User deleted successfully');
      navigate('/users');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete user');
    }
  };

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  if (!user) {
    return (
      <Card>
        <Title level={3}>User not found</Title>
        <Button onClick={() => navigate('/users')}>Back to Users</Button>
      </Card>
    );
  }

  const roleColors = {
    admin: 'red',
    manager: 'blue',
    tenant: 'green',
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/users')}>
          Back to Users
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card
            title="User Information"
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/users/${id}/edit`)}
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
            <div style={{ marginBottom: 24, textAlign: 'center' }}>
              <Avatar
                size={80}
                style={{ backgroundColor: '#1890ff', marginBottom: 16 }}
              >
                {user.firstName[0]}{user.lastName[0]}
              </Avatar>
              <Title level={4}>{user.firstName} {user.lastName}</Title>
              <Space>
                <Tag color={roleColors[user.role]}>{user.role.toUpperCase()}</Tag>
                <Tag color={user.status === 'active' ? 'green' : 'red'}>
                  {user.status.toUpperCase()}
                </Tag>
              </Space>
            </div>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="Email">
                <Space>
                  <MailOutlined />
                  <a href={`mailto:${user.email}`}>{user.email}</a>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Phone">
                <Space>
                  <PhoneOutlined />
                  <a href={`tel:${user.phone}`}>{user.phone}</a>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Role">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {new Date(user.createdAt).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(user.updatedAt).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="User Activity">
            {/* Activity log would go here if available */}
            <Typography.Text type="secondary">
              User activity history coming soon.
            </Typography.Text>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default UserDetail;