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
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useGetApartmentsQuery, useDeleteApartmentMutation } from '../../store/api/apartmentApi';
import { useDispatch, useSelector } from 'react-redux';
import {
  setApartments,
  setLoading,
  setError,
  setFilters,
  resetFilters,
} from '../../store/slices/apartmentSlice';
import { APARTMENT_AVAILABILITY } from '../../utils/constants';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons';

const { Title } = Typography;
const { Option } = Select;

const ApartmentList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.apartment);
  const { data, isLoading, error } = useGetApartmentsQuery(filters);

  const [deleteApartment, { loading: deleteLoading }] = useDeleteApartmentMutation();

  useEffect(() => {
    if (data) {
      dispatch(setApartments(data));
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(setError(error?.data?.message || 'Failed to fetch apartments'));
      message.error(error?.data?.message || 'Failed to fetch apartments');
    }
  }, [error, dispatch]);

  const handleDelete = async (id) => {
    try {
      await deleteApartment(id).unwrap();
      message.success('Apartment deleted successfully');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete apartment');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      render: (address, record) => `${address}, ${record.city}`,
    },
    {
      title: 'Size',
      dataIndex: 'sqm',
      key: 'sqm',
      render: (sqm) => `${sqm} m²`,
      sorter: (a, b) => a.sqm - b.sqm,
    },
    {
      title: 'Rooms',
      dataIndex: 'rooms',
      key: 'rooms',
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price.toLocaleString()}/mo`,
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: 'Availability',
      dataIndex: 'available',
      key: 'available',
      render: (available) => (
        <Tag color={available ? 'green' : 'red'}>
          {available ? 'Available' : 'Occupied'}
        </Tag>
      ),
      filters: [
        { text: 'Available', value: true },
        { text: 'Occupied', value: false },
      ],
      onFilter: (value, record) => record.available === value,
    },
    {
      title: 'Photo',
      dataIndex: 'photos',
      key: 'photo',
      render: (photos) =>
        photos && photos.length > 0 ? (
          <img
            src={photos[0]}
            alt="apartment"
            style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }}
          />
        ) : (
          <span>No photo</span>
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
            onClick={() => navigate(`/apartments/${record._id}/edit`)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete apartment"
            description="Are you sure you want to delete this apartment?"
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
        <Title level={2}>Apartments</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/apartments/new')}
        >
          Add Apartment
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input
              placeholder="Search apartments..."
              prefix={<SearchOutlined />}
              value={filters.search || ''}
              onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="City"
              style={{ width: '100%' }}
              value={filters.city || undefined}
              onChange={(value) => dispatch(setFilters({ city: value }))}
              allowClear
            >
              {/* Cities would be populated from data */}
            </Select>
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Select
              placeholder="Availability"
              style={{ width: '100%' }}
              value={filters.available !== null ? filters.available : undefined}
              onChange={(value) => dispatch(setFilters({ available: value }))}
              allowClear
            >
              <Option value={true}>Available</Option>
              <Option value={false}>Occupied</Option>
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
        dataSource={data?.apartments || []}
        rowKey="_id"
        loading={isLoading}
        pagination={{
          current: data?.pagination?.page || filters.page,
          total: data?.pagination?.total,
          pageSize: data?.pagination?.limit || filters.limit,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} apartments`,
        }}
        scroll={{ x: 1200 }}
      />
    </div>
  );
};

export default ApartmentList;