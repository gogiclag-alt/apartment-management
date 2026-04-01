import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Tag, Button, Image, Descriptions, Spin, message } from 'antd';
import { useGetApartmentQuery, useDeleteApartmentMutation } from '../../store/api/apartmentApi';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const ApartmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: apartment, isLoading, error } = useGetApartmentQuery(id);
  const [deleteApartment, { loading: deleteLoading }] = useDeleteApartmentMutation();

  useEffect(() => {
    if (error) {
      message.error(error?.data?.message || 'Failed to load apartment');
    }
  }, [error]);

  const handleDelete = async () => {
    try {
      await deleteApartment(id).unwrap();
      message.success('Apartment deleted successfully');
      navigate('/apartments');
    } catch (err) {
      message.error(err?.data?.message || 'Failed to delete apartment');
    }
  };

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '50px auto' }} />;
  }

  if (!apartment) {
    return (
      <Card>
        <Title level={3}>Apartment not found</Title>
        <Button onClick={() => navigate('/apartments')}>Back to Apartments</Button>
      </Card>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/apartments')}>
          Back to Apartments
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={16}>
          <Card
            cover={
              apartment.photos && apartment.photos.length > 0 ? (
                <Image
                  src={apartment.photos[0]}
                  alt={apartment.name}
                  style={{ height: 400, objectFit: 'cover' }}
                  preview={{
                    mask: 'View Photos',
                    items: apartment.photos.map((photo) => ({
                      src: photo,
                      alt: apartment.name,
                    })),
                  }}
                />
              ) : (
                <div
                  style={{
                    height: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f0f0f0',
                  }}
                >
                  <Text type="secondary">No Photos Available</Text>
                </div>
              )
            }
          >
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/apartments/${id}/edit`)}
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
            </div>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="Name">{apartment.name}</Descriptions.Item>
              <Descriptions.Item label="Address">{apartment.address}</Descriptions.Item>
              <Descriptions.Item label="City">{apartment.city}</Descriptions.Item>
              <Descriptions.Item label="Size">{apartment.sqm} m²</Descriptions.Item>
              <Descriptions.Item label="Rooms">{apartment.rooms}</Descriptions.Item>
              <Descriptions.Item label="Monthly Rent">
                <Text strong>${apartment.price.toLocaleString()}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Availability">
                <Tag color={apartment.available ? 'green' : 'red'}>
                  {apartment.available ? 'Available' : 'Occupied'}
                </Tag>
              </Descriptions.Item>
              {apartment.description && (
                <Descriptions.Item label="Description">
                  {apartment.description}
                </Descriptions.Item>
              )}
              {apartment.landlord && (
                <Descriptions.Item label="Landlord">
                  {apartment.landlord.firstName} {apartment.landlord.lastName}
                  <br />
                  <a href={`mailto:${apartment.landlord.email}`}>{apartment.landlord.email}</a>
                </Descriptions.Item>
              )}
            </Descriptions>

            {apartment.photos && apartment.photos.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <Title level={4}>Photos ({apartment.photos.length})</Title>
                <Row gutter={[16, 16]}>
                  {apartment.photos.map((photo, index) => (
                    <Col key={index} xs={12} sm={8} md={6}>
                      <Image
                        src={photo}
                        alt={`Apartment photo ${index + 1}`}
                        style={{ width: '100%', height: 120, objectFit: 'cover' }}
                        preview={{ src: photo }}
                      />
                    </Col>
                  ))}
                </Row>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Current Tenant" style={{ marginBottom: 16 }}>
            {apartment.tenant ? (
              <div>
                <Title level={5}>{apartment.tenant.firstName} {apartment.tenant.lastName}</Title>
                <Text type="secondary">{apartment.tenant.email}</Text>
                <br />
                <Text>{apartment.tenant.phone}</Text>
              </div>
            ) : (
              <Text type="secondary">No current tenant</Text>
            )}
          </Card>

          <Card title="Lease Information">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Lease Start">
                {apartment.tenant?.leaseStartDate
                  ? new Date(apartment.tenant.leaseStartDate).toLocaleDateString()
                  : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Lease End">
                {apartment.tenant?.leaseEndDate
                  ? new Date(apartment.tenant.leaseEndDate).toLocaleDateString()
                  : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={apartment.tenant?.status === 'active' ? 'green' : 'default'}>
                  {apartment.tenant?.status || 'Vacant'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ApartmentDetail;