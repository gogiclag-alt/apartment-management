import React, { useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Typography,
  Card,
  Row,
  Col,
  Input,
  Select,
  Popconfirm,
  message,
  Avatar,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useGetUsersQuery, useDeleteUserMutation } from '../../store/api/userApi';
import { useDispatch, useSelector } from 'react-redux';
import { setUsers, setLoading, setError, setFilters, resetFilters } from '../../store/slices/userSlice';
import { USER_ROLES } from '../../utils/constants';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MailOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const UserList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.user);
  const { data, isLoading, error } = useGetUsersQuery(filters);

  const [deleteUser, { loading: deleteLoading }] = useDeleteUserMutation();

  useEffect(() => {
    if (data) {
      dispatch(setUsers(data));
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(setError(error?.data?.message || 'Failed to fetch users'));
      message.error(error?.data?.message || 'Failed to fetch users');
    }
  }, [error, dispatch]);

  const handleDelete = async (id) => {
    try {
      await deleteUser(id).unwrap();
      message.success('User deleted successfully');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <Space>
          <Avatar style={{ backgroundColor: '#1890ff' }}>
            {record.firstName[0]}{record.lastName[0]}
          </Avatar>
          {record.firstName} {record.lastName}
        </Space>
      ),
      sorter: (a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email) => (
        <a href={`mailto:${email}`}>
          <MailOutlined /> {email}
        </a>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => {
        const colors = {
          admin: 'red',
          manager: 'blue',
          tenant: 'green',
        };
        return <Tag color={colors[role]}>{role.toUpperCase()}</Tag>;
      },
      filters: Object.values(USER_ROLES).map((role) => ({
        text: role.toUpperCase(),
        value: role,
      })),
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/users/${record._id}/edit`)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete user"
            description="Are you sure you want to delete this user?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ loading: deleteLoading }}
          >
            <Button
              type="primary"
              danger
              size="small"
              icon={<DeleteOutlined />}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={2}>Users</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/users/new')}
        >
          Add User
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Search users..."
              prefix={<SearchOutlined />}
              value={filters.search || ''}
              onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Role"
              style={{ width: '100%' }}
              value={filters.role || undefined}
              onChange={(value) => dispatch(setFilters({ role: value }))}
              allowClear
            >
              {Object.values(USER_ROLES).map((role) => (
                <Option key={role} value={role}>
                  {role.toUpperCase()}
                </Option>
              ))}
            </Select>
          </Col>
          <Col>
            <Button onClick={() => dispatch(resetFilters())}>Reset Filters</Button>
          </Col>
        </Row>
      </Card>

      <Table
        rowSelection={{ type: 'checkbox' }}
        columns={columns}
        dataSource={data?.users || []}
        rowKey="_id"
        loading={isLoading}
        pagination={{
          current: data?.pagination?.page || filters.page,
          total: data?.pagination?.total,
          pageSize: data?.pagination?.limit || filters.limit,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} users`,
        }}
        scroll={{ x: 1000 }}
      />
    </div>
  );
};

export default UserList;