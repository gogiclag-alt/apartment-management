import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Typography,
  Row,
  Col,
  Switch,
  message,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from '../../store/api/userApi';
import { clearCurrentUser } from '../../store/slices/userSlice';
import { USER_ROLES } from '../../utils/constants';

const { Title } = Typography;

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = !!id;

  const [createUser, { loading: createLoading }] = useCreateUserMutation();
  const [updateUser, { loading: updateLoading }] = useUpdateUserMutation();

  const { currentUser } = useSelector((state) => state.user);
  const [form] = Form.useForm();
  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (isEdit && currentUser) {
      form.setFieldsValue({
        ...currentUser,
        isActive: currentUser.status === 'active',
      });
    }
  }, [isEdit, currentUser, form]);

  const onFinish = async (values) => {
    try {
      const userData = {
        ...values,
        status: values.isActive ? 'active' : 'inactive',
        password: values.password || undefined,
      };
      delete userData.isActive;

      if (isEdit) {
        await updateUser({ id, userData }).unwrap();
        message.success('User updated successfully');
      } else {
        await createUser(userData).unwrap();
        message.success('User created successfully');
      }
      navigate('/users');
    } catch (error) {
      message.error(error?.data?.message || (isEdit ? 'Failed to update user' : 'Failed to create user'));
    }
  };

  const getInitialValues = () => {
    if (isEdit) {
      return {};
    }
    return {
      role: USER_ROLES.TENANT,
      isActive: true,
    };
  };

  return (
    <div>
      <Title level={2}>{isEdit ? 'Edit User' : 'Create User'}</Title>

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
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="lastName"
              label="Last Name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input />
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
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="role"
              label="Role"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Select>
                {Object.values(USER_ROLES).map((role) => (
                  <Select.Option key={role} value={role}>
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="isActive"
              label="Active"
              valuePropName="checked"
            >
              <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
            </Form.Item>
          </Col>
        </Row>

        {!isEdit && (
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Required' },
                  { min: 6, message: 'At least 6 characters' },
                ]}
              >
                <Input.Password />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Required' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject('Passwords do not match');
                    },
                  }),
                ]}
              >
                <Input.Password />
              </Form.Item>
            </Col>
          </Row>
        )}

        {isEdit && (
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="password"
                label="New Password (optional)"
              >
                <Input.Password placeholder="Leave blank to keep current" />
              </Form.Item>
            </Col>
          </Row>
        )}

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Update User' : 'Create User'}
            </Button>
            <Button onClick={() => navigate('/users')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default UserForm;