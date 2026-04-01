import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Button,
  Card,
  Typography,
  Row,
  Col,
  Upload,
  message,
  Modal,
  Space,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CloseOutlined } from '@ant-design/icons';
import { useCreateApartmentMutation, useUpdateApartmentMutation, useUploadApartmentPhotoMutation, useDeleteApartmentPhotoMutation } from '../../store/api/apartmentApi';
import { setCurrentApartment, clearCurrentApartment } from '../../store/slices/apartmentSlice';
import { validateApartmentForm } from '../../utils/validators';
import Spinner from '../../components/loading/Spinner';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ApartmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = !!id;

  const [createApartment, { loading: createLoading }] = useCreateApartmentMutation();
  const [updateApartment, { loading: updateLoading }] = useUpdateApartmentMutation();
  const [uploadPhoto, { loading: uploadLoading }] = useUploadApartmentPhotoMutation();
  const [deletePhoto] = useDeleteApartmentPhotoMutation();

  const { currentApartment } = useSelector((state) => state.apartment);
  const [form] = Form.useForm();
  const [photoList, setPhotoList] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (isEdit && currentApartment) {
      form.setFieldsValue({
        ...currentApartment,
        available: currentApartment.available || true,
      });
      setPhotoList(currentApartment.photos || []);
    }
  }, [isEdit, currentApartment, form]);

  const onFinish = async (values) => {
    try {
      const formData = new FormData();
      Object.keys(values).forEach((key) => {
        if (key !== 'photos' && values[key] !== undefined && values[key] !== null) {
          formData.append(key, values[key]);
        }
      });

      // Add photos if any
      photoList.forEach((photo, index) => {
        if (photo.originFileObj) {
          formData.append('photos', photo.originFileObj);
        }
      });

      if (isEdit) {
        await updateApartment({ id, formData }).unwrap();
        message.success('Apartment updated successfully');
      } else {
        await createApartment(formData).unwrap();
        message.success('Apartment created successfully');
      }
      navigate('/apartments');
    } catch (error) {
      message.error(error?.data?.message || (isEdit ? 'Failed to update apartment' : 'Failed to create apartment'));
    }
  };

  const handleUpload = async (file) => {
    if (!isEdit) {
      message.warning('Save the apartment first before uploading photos');
      return false;
    }

    const formData = new FormData();
    formData.append('photo', file);

    try {
      const result = await uploadPhoto({ apartmentId: id, formData }).unwrap();
      setPhotoList((prev) => [...prev, result.photo]);
      message.success('Photo uploaded successfully');
      return false; // Prevent auto upload
    } catch (error) {
      message.error(error?.data?.message || 'Failed to upload photo');
      return false;
    }
  };

  const handleRemovePhoto = async (photoId) => {
    try {
      await deletePhoto({ apartmentId: id, photoId }).unwrap();
      setPhotoList((prev) => prev.filter((p) => p._id !== photoId));
      message.success('Photo removed');
    } catch (error) {
      message.error(error?.data?.message || 'Failed to remove photo');
    }
  };

  const handlePreview = (file) => {
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
  };

  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  const getInitialValues = () => {
    return {
      available: true,
    };
  };

  return (
    <div>
      <Title level={2}>{isEdit ? 'Edit Apartment' : 'Create Apartment'}</Title>

      <Form
        form={form}
        layout="vertical"
        initialValues={getInitialValues()}
        onFinish={onFinish}
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="name"
              label="Apartment Name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="e.g., Sunset Boulevard Apt 5B" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="city"
              label="City"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="e.g., New York" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="address"
          label="Address"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Input placeholder="Full street address" />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item
              name="sqm"
              label="Size (sqm)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber
                min={1}
                style={{ width: '100%' }}
                placeholder="Square meters"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              name="rooms"
              label="Number of Rooms"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber
                min={1}
                style={{ width: '100%' }}
                placeholder="Bedrooms"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item
              name="price"
              label="Monthly Rent ($)"
              rules={[{ required: true, message: 'Required' }]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                prefix="$"
                placeholder="Monthly price"
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="description" label="Description">
          <TextArea rows={4} placeholder="Apartment description..." />
        </Form.Item>

        <Form.Item name="available" label="Available" valuePropName="checked">
          <Switch checkedChildren="Available" unCheckedChildren="Occupied" />
        </Form.Item>

        <Card title="Photos" style={{ marginBottom: 24 }}>
          <Upload
            listType="picture-card"
            fileList={photoList}
            onPreview={handlePreview}
            customRequest={handleUpload}
            onRemove={(file) => {
              if (file._id) {
                handleRemovePhoto(file._id);
              } else {
                setPhotoList((prev) => prev.filter((item) => item.uid !== file.uid));
              }
            }}
          >
            {photoList.length >= 8 ? null : uploadButton}
          </Upload>
          <Modal open={previewOpen} title="Preview" footer={null} onCancel={() => setPreviewOpen(false)}>
            <img alt="preview" style={{ width: '100%' }} src={previewImage} />
          </Modal>
          <Text type="secondary">Maximum 8 photos per apartment</Text>
        </Card>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? 'Update Apartment' : 'Create Apartment'}
            </Button>
            <Button onClick={() => navigate('/apartments')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ApartmentForm;