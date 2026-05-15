import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, Space, message, Tag, Typography, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/axios';

const { Title } = Typography;

const WarehouseMaster = () => {
  const [data, setData] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
    fetchLocations();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/warehouses');
      setData(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch warehouses');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data || []);
    } catch (error) {}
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

  const handleSave = async (values) => {
    try {
      if (editingItem) {
        await api.put(`/warehouses/${editingItem.id}`, values);
        message.success('Warehouse updated');
      } else {
        await api.post('/warehouses', values);
        message.success('Warehouse added');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      message.error('Save failed');
    }
  };

  const columns = [
    { title: 'Warehouse Code', dataIndex: 'warehouse_code', key: 'warehouse_code' },
    { title: 'Warehouse Name', dataIndex: 'warehouse_name', key: 'warehouse_name' },
    { title: 'Location', dataIndex: ['location', 'plant_location'], key: 'location' },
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
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4}>Warehouse Master</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Add Warehouse</Button>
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
        title={editingItem ? 'Edit Warehouse' : 'Add Warehouse'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="warehouse_code" label="Warehouse Code" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="warehouse_name" label="Warehouse Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="location_id" label="Location" rules={[{ required: true }]}>
            <Select placeholder="Select location">
              {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue={1}>
            <Select>
              <Select.Option value={1}>ACTIVE</Select.Option>
              <Select.Option value={0}>INACTIVE</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WarehouseMaster;
