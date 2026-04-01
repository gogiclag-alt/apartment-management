import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Card,
  Typography,
  Row,
  Col,
  InputNumber,
  message,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { useCreateTenantMutation, useUpdateTenantMutation } from '../../store/api/tenantApi';
import { useGetApartmentsQuery } from '../../store/api/apartmentApi';
import { setCurrentTenant, clearCurrentTenant } from '../../store/slices/tenantSlice';
import { validateTenantForm } from '../../utils/validators';
import { TENANT_STATUS } from '../../utils/constants';

const { Title } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const TenantForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = !!id;

  const [createTenant, { loading: createLoading }] = useCreateTenantMutation();
  const [updateTenant, { loading: updateLoading }] = useUpdateTenantMutation();
  const { data: apartmentsData } = useGetApartmentsQuery({ available: true, limit: 100 });

  const { currentTenant } = useSelector((state) => state.tenant);
  const [form] = Form.useForm();

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (isEdit && currentTenant) {
      form.setFieldsValue({
        ...currentTenant,
        apartment: currentTenant.apartment?._id,
        leaseDates: [
          dayjs(currentTenant.leaseStartDate),
          dayjs(currentTenant.leaseEndDate),
        ],
      });
    }
  }, [isEdit, currentTenant, form]);

  const onFinish = async (values) => {
    try {
      const formData = {
        ...values,
        apartment: values.apartment || null,
        leaseStartDate: values.leaseDates[0].format('YYYY-MM-DD'),
        leaseEndDate: values.leaseDates[1].format('YYYY-MM-DD'),
      };
      delete formData.leaseDates;

      if (isEdit) {
        await updateTenant({ id, tenantData: formData }).unwrap();
        message.success('Tenant updated successfully');
      } else {
        await createTenant(formData).unwrap();
        message.success('Tenant created successfully');
      }
      navigate('/tenants');
    } catch (error) {
      message.error(error?.data?.message || (isEdit ? 'Failed to update tenant' : 'Failed to create tenant'));
    }
  };

  const getInitialValues = () => {
    return {
      status: TENANT_STATUS.PENDING,
    };
  };

  return (
    <div>
      <Title level={2}>{isEdit ? 'Edit Tenant' : 'Create Tenant'}</Title>

      <Form
        form={form}
        layout="vertical"
        initialValues={getInitialValues()}
        onFinish={onFinish}
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="firstName"
              label="First Name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="First name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="lastName"
              label="Last Name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="Last name" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Required' },
                { type: 'email', message: 'Invalid email' },
              ]}
            >
              <Input placeholder="email@example.com" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="+1 (555) 000-0000" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="apartment"
              label="Apartment"
            >
              <Select placeholder="Select apartment (optional)" allowClear>
                {apartmentsData?.apartments?.map((apt) => (
                  <Option key={apt._id} value={apt._id}>
                    {apt.name} - {apt.address}, {apt.city}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Select>
                {Object.values(TENANT_STATUS).map((status) => (
                  <Option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="leaseDates"
          label="Lease Period"
          rules={[{ required: true, message: 'Required' }]}
        >
          <RangePicker style={{ width: '100%' }} />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="emergencyContact"
              label="Emergency Contact"
            >
              <Input placeholder="Name and phone" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="notes"
          label="Notes"
        >
          <Input.TextArea rows={4} placeholder="Additional notes..." />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Update Tenant' : 'Create Tenant'}
            </Button>
            <Button onClick={() => navigate('/tenants')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default TenantForm;