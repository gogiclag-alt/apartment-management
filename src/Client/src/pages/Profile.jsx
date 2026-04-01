import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Typography, Row, Col, Avatar } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';
import { useUpdateProfileMutation, useChangePasswordMutation } from '../store/api/authApi';
import { validateEmail, validatePhone } from '../utils/validators';

const { Title, Text } = Typography;

const Profile = () => {
  const { user } = useAuth();
  const [updateProfile, { loading: updateLoading }] = useUpdateProfileMutation();
  const [changePassword, { loading: passwordLoading }] = useChangePasswordMutation();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileUpdate = async (values) => {
    try {
      await updateProfile(values).unwrap();
      message.success('Profile updated successfully');
    } catch (error) {
      message.error(error?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (values) => {
    try {
      await changePassword(values).unwrap();
      message.success('Password changed successfully');
      passwordForm.resetFields();
    } catch (error) {
      message.error(error?.data?.message || 'Failed to change password');
    }
  };

  const getInitialProfileValues = () => {
    if (!user) return {};
    return {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
    };
  };

  return (
    <div>
      <Title level={2}>Profile</Title>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Avatar
                size={80}
                style={{ backgroundColor: '#1890ff', marginBottom: 16 }}
                icon={<UserOutlined />}
              >
                {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
              </Avatar>
              <Title level={4}>{user?.firstName} {user?.lastName}</Title>
              <Text type="secondary">{user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}</Text>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card>
            <div style={{ marginBottom: 16 }}>
              <Button
                type={activeTab === 'profile' ? 'primary' : 'default'}
                onClick={() => setActiveTab('profile')}
                style={{ marginRight: 8 }}
              >
                Edit Profile
              </Button>
              <Button
                type={activeTab === 'password' ? 'primary' : 'default'}
                onClick={() => setActiveTab('password')}
              >
                Change Password
              </Button>
            </div>

            {activeTab === 'profile' && (
              <Form
                form={profileForm}
                layout="vertical"
                initialValues={getInitialProfileValues()}
                onFinish={handleProfileUpdate}
              >
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="firstName"
                      label="First Name"
                      rules={[{ required: true, message: 'Required' }]}
                    >
                      <Input prefix={<UserOutlined />} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="lastName"
                      label="Last Name"
                      rules={[{ required: true, message: 'Required' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Required' },
                    { type: 'email', message: 'Invalid email' },
                  ]}
                >
                  <Input prefix={<MailOutlined />} />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="Phone"
                  rules={[
                    { required: true, message: 'Required' },
                    { validator: (_, value) => validatePhone(value) ? Promise.resolve() : Promise.reject('Invalid phone') }
                  ]}
                >
                  <Input prefix={<PhoneOutlined />} />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={updateLoading}>
                    Save Changes
                  </Button>
                </Form.Item>
              </Form>
            )}

            {activeTab === 'password' && (
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={handlePasswordChange}
              >
                <Form.Item
                  name="currentPassword"
                  label="Current Password"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Input.Password prefix={<LockOutlined />} />
                </Form.Item>

                <Form.Item
                  name="newPassword"
                  label="New Password"
                  rules={[
                    { required: true, message: 'Required' },
                    { min: 6, message: 'At least 6 characters' },
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label="Confirm New Password"
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: 'Required' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject('Passwords do not match');
                      },
                    }),
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={passwordLoading}>
                    Change Password
                  </Button>
                </Form.Item>
              </Form>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;