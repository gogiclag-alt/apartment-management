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
import { useGetTenantsQuery, useDeleteTenantMutation } from '../../store/api/tenantApi';
import { useDispatch, useSelector } from 'react-redux';
import { setTenants, setLoading, setError, setFilters, resetFilters } from '../../store/slices/tenantSlice';
import { TENANT_STATUS } from '../../utils/constants';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MailOutlined,
  PhoneOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const TenantList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.tenant);
  const { data, isLoading, error } = useGetTenantsQuery(filters);

  const [deleteTenant, { loading: deleteLoading }] = useDeleteTenantMutation();

  useEffect(() => {
    if (data) {
      dispatch(setTenants(data));
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(setError(error?.data?.message || 'Failed to fetch tenants'));
      message.error(error?.data?.message || 'Failed to fetch tenants');
    }
  }, [error, dispatch]);

  const handleDelete = async (id) => {
    try {
      await deleteTenant(id).unwrap();
      message.success('Tenant deleted successfully');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete tenant');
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
      render: (phone) => (
        <span>
          <PhoneOutlined /> {phone}
        </span>
      ),
    },
    {
      title: 'Apartment',
      dataIndex: ['apartment', 'name'],
      key: 'apartment',
      render: (apartment) => apartment || 'Not assigned',
    },
    {
      title: 'Lease Period',
      key: 'lease',
      render: (_, record) => (
        <div>
          <div>{new Date(record.leaseStartDate).toLocaleDateString()}</div>
          <div style={{ color: '#888', fontSize: 12 }}>to</div>
          <div>{new Date(record.leaseEndDate).toLocaleDateString()}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          active: 'green',
          inactive: 'red',
          pending: 'orange',
          evicted: 'purple',
        };
        return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>;
      },
      filters: Object.values(TENANT_STATUS).map((status) => ({
        text: status.toUpperCase(),
        value: status,
      })),
      onFilter: (value, record) => record.status === value,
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
            onClick={() => navigate(`/tenants/${record._id}/edit`)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete tenant"
            description="Are you sure you want to delete this tenant?"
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
        <Title level={2}>Tenants</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/tenants/new')}
        >
          Add Tenant
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Search tenants..."
              prefix={<SearchOutlined />}
              value={filters.search || ''}
              onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Status"
              style={{ width: '100%' }}
              value={filters.status || undefined}
              onChange={(value) => dispatch(setFilters({ status: value }))}
              allowClear
            >
              {Object.values(TENANT_STATUS).map((status) => (
                <Option key={status} value={status}>
                  {status.toUpperCase()}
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
        dataSource={data?.tenants || []}
        rowKey="_id"
        loading={isLoading}
        pagination={{
          current: data?.pagination?.page || filters.page,
          total: data?.pagination?.total,
          pageSize: data?.pagination?.limit || filters.limit,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} tenants`,
        }}
        scroll={{ x: 1200 }}
      />
    </div>
  );
};

export default TenantList;