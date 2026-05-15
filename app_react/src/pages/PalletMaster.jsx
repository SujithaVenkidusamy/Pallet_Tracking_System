import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, Space, message, Tag, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../api/axios';

const { Title } = Typography;

const PalletMaster = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/pallets');
      setData(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch pallets');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/pallets/${id}`);
      message.success('Pallet deleted');
      fetchData();
    } catch (error) {
      message.error('Delete failed');
    }
  };

  const handleSave = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/pallets/${editingItem.id}`, values);
        message.success('Pallet updated');
      } else {
        await api.post('/pallets', values);
        message.success('Pallet added');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Save failed');
    }
  };

  const columns = [
    { title: 'Pallet Code', dataIndex: 'pallet_code', key: 'pallet_code' },
    { title: 'Pallet Name', dataIndex: 'pallet_name', key: 'pallet_name' },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => <Tag color={status === 1 ? 'green' : 'red'}>{status === 1 ? 'ACTIVE' : 'INACTIVE'}</Tag>
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4}>Pallet Master</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Add Pallet</Button>
      </div>

      <Card className="enterprise-card">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
        />
      </Card>

      <Modal
        title={editingItem ? 'Edit Pallet' : 'Add Pallet'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="pallet_code" label="Pallet Code" rules={[{ required: true }]}>
            <Input placeholder="e.g. PALLET-001" />
          </Form.Item>
          <Form.Item name="pallet_name" label="Pallet Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Standard Wooden Pallet" />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue={1}>
            <Tag color={form.getFieldValue('status') === 1 ? 'green' : 'red'}>
               {form.getFieldValue('status') === 1 ? 'ACTIVE' : 'INACTIVE'}
            </Tag>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PalletMaster;
