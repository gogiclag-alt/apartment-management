import React, { useState, useEffect } from 'react';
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
  message,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useGetMaintenanceRequestsQuery } from '../../store/api/maintenanceApi';
import { useDispatch, useSelector } from 'react-redux';
import {
  setRequests,
  setLoading,
  setError,
  setFilters,
  resetFilters,
} from '../../store/slices/maintenanceSlice';
import { MAINTENANCE_PRIORITIES, MAINTENANCE_STATUS } from '../../utils/constants';
import {
  PlusOutlined,
  EditOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const MaintenanceList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.maintenance);
  const { data, isLoading, error } = useGetMaintenanceRequestsQuery(filters);

  useEffect(() => {
    if (data) {
      dispatch(setRequests(data));
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(setError(error?.data?.message || 'Failed to fetch maintenance requests'));
      message.error(error?.data?.message || 'Failed to fetch maintenance requests');
    }
  }, [error, dispatch]);

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      sorter: (a, b) => a.title.localeCompare(b.title),
    },
    {
      title: 'Apartment',
      dataIndex: ['apartment', 'name'],
      key: 'apartment',
      render: (apartment) => apartment || 'N/A',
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
        return (
          <Tag color={colors[priority]} icon={<ExclamationCircleOutlined />}>
            {priority.toUpperCase()}
          </Tag>
        );
      },
      filters: Object.values(MAINTENANCE_PRIORITIES).map((p) => ({
        text: p.toUpperCase(),
        value: p,
      })),
      onFilter: (value, record) => record.priority === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={
          status === 'open' ? 'red' :
          status === 'in_progress' ? 'blue' : 'green'
        }>
          {status.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
      filters: Object.values(MAINTENANCE_STATUS).map((s) => ({
        text: s.replace('_', ' ').toUpperCase(),
        value: s,
      })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/maintenance/${record._id}`)}
          >
            View
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={2}>Maintenance Requests</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/maintenance/new')}
        >
          New Request
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Search requests..."
              prefix={<SearchOutlined />}
              value={filters.search || ''}
              onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Priority"
              style={{ width: '100%' }}
              value={filters.priority || undefined}
              onChange={(value) => dispatch(setFilters({ priority: value }))}
              allowClear
            >
              {Object.values(MAINTENANCE_PRIORITIES).map((p) => (
                <Option key={p} value={p}>
                  {p.toUpperCase()}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Status"
              style={{ width: '100%' }}
              value={filters.status || undefined}
              onChange={(value) => dispatch(setFilters({ status: value }))}
              allowClear
            >
              {Object.values(MAINTENANCE_STATUS).map((s) => (
                <Option key={s} value={s}>
                  {s.replace('_', ' ').toUpperCase()}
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
        dataSource={data?.requests || []}
        rowKey="_id"
        loading={isLoading}
        pagination={{
          current: data?.pagination?.page || filters.page,
          total: data?.pagination?.total,
          pageSize: data?.pagination?.limit || filters.limit,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} requests`,
        }}
        scroll={{ x: 1000 }}
      />
    </div>
  );
};

export default MaintenanceList;