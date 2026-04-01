import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  DatePicker,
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
import {
  useCreateMaintenanceRequestMutation,
  useUpdateMaintenanceRequestMutation,
} from '../../store/api/maintenanceApi';
import { useGetApartmentsQuery } from '../../store/api/apartmentApi';
import { setCurrentRequest, clearCurrentRequest } from '../../store/slices/maintenanceSlice';
import { MAINTENANCE_PRIORITIES, MAINTENANCE_STATUS } from '../../utils/constants';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const MaintenanceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = !!id;

  const [createRequest, { loading: createLoading }] = useCreateMaintenanceRequestMutation();
  const [updateRequest, { loading: updateLoading }] = useUpdateMaintenanceMutation();
  const { data: apartmentsData } = useGetApartmentsQuery({ limit: 100 });

  const { currentRequest } = useSelector((state) => state.maintenance);
  const [form] = Form.useForm();
  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (isEdit && currentRequest) {
      form.setFieldsValue({
        ...currentRequest,
        apartment: currentRequest.apartment?._id,
        assignedTo: currentRequest.assignedTo?._id,
        completedAt: currentRequest.completedAt ? dayjs(currentRequest.completedAt) : null,
      });
    }
  }, [isEdit, currentRequest, form]);

  const onFinish = async (values) => {
    try {
      const formData = {
        ...values,
        apartment: values.apartment || null,
        assignedTo: values.assignedTo || null,
        completedAt: values.completedAt ? values.completedAt.format('YYYY-MM-DD HH:mm:ss') : null,
      };
      delete formData.completedAt;

      if (isEdit) {
        await updateRequest({ id, requestData: formData }).unwrap();
        message.success('Maintenance request updated successfully');
      } else {
        await createRequest(formData).unwrap();
        message.success('Maintenance request created successfully');
      }
      navigate('/maintenance');
    } catch (error) {
      message.error(error?.data?.message || (isEdit ? 'Failed to update request' : 'Failed to create request'));
    }
  };

  const getInitialValues = () => {
    return {
      priority: MAINTENANCE_PRIORITIES.MEDIUM,
      status: MAINTENANCE_STATUS.OPEN,
    };
  };

  return (
    <div>
      <Title level={2}>{isEdit ? 'Edit Maintenance Request' : 'Create Maintenance Request'}</Title>

      <Form
        form={form}
        layout="vertical"
        initialValues={getInitialValues()}
        onFinish={onFinish}
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="title"
              label="Title"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="Brief description of the issue" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="apartment"
              label="Apartment"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Select placeholder="Select apartment" showSearch optionFilterProp="children">
                {apartmentsData?.apartments?.map((apt) => (
                  <Option key={apt._id} value={apt._id}>
                    {apt.name} - {apt.address}, {apt.city}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Required' }]}
        >
          <TextArea rows={4} placeholder="Detailed description of the maintenance issue..." />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item
              name="priority"
              label="Priority"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Select>
                {Object.values(MAINTENANCE_PRIORITIES).map((p) => (
                  <Option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Select>
                {Object.values(MAINTENANCE_STATUS).map((s) => (
                  <Option key={s} value={s}>
                    {s.replace('_', ' ').charAt(0).toUpperCase() + s.replace('_', ' ').slice(1)}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              name="completedAt"
              label="Completion Date"
            >
              <DatePicker showTime style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Update Request' : 'Create Request'}
            </Button>
            <Button onClick={() => navigate('/maintenance')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default MaintenanceForm;