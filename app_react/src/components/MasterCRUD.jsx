import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Modal, Form, Select, Switch, message, Typography, Tag, Popconfirm } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const MasterCRUD = ({
  title,
  endpoint,
  columns,
  formFields,
  searchPlaceholder = "Search...",
  idField = "id",
  hideSearch = false,
  beforeEdit = null
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');

  const fetchData = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get(`/${endpoint}`, {
        params: {
          page,
          search
        }
      });
      const result = response.data;
      setData(result.data || []);
      setPagination({
        current: result.current_page,
        pageSize: result.per_page,
        total: result.total
      });
    } catch (error) {
      message.error(`Failed to fetch ${title} data`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, title]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (value) => {
    setSearchText(value);
    fetchData(1, value);
  };

  const handleTableChange = (newPagination) => {
    fetchData(newPagination.current, searchText);
  };

  const showModal = (record = null) => {
    if (record) {
      setEditingId(record[idField]);
      const transformedRecord = beforeEdit ? beforeEdit(record) : record;
      form.setFieldsValue(transformedRecord);
    } else {
      setEditingId(null);
      form.resetFields();
      form.setFieldsValue({ status: 1 });
    }
    setIsModalOpen(true);
  };


  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const onFinish = async (values) => {
    try {
      if (editingId) {
        await api.put(`/${endpoint}/${editingId}`, values);
        message.success(`${title} updated successfully`);
      } else {
        await api.post(`/${endpoint}`, values);
        message.success(`${title} created successfully`);
      }
      setIsModalOpen(false);
      fetchData(pagination.current, searchText);
    } catch (error) {
      message.error(error.response?.data?.message || `Operation failed`);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/${endpoint}/${id}`);
      message.success(`${title} deleted successfully`);
      fetchData(pagination.current, searchText);
    } catch (error) {
      message.error(`Failed to delete ${title}`);
    }
  };

  const extendedColumns = [
    ...columns,
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },

    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="middle">
          <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
          <Popconfirm title="Are you sure to delete?" onConfirm={() => handleDelete(record[idField])}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card bordered={false} className="master-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>{title} Master</Title>
        <Space>
          {!hideSearch && (
            <Input
              placeholder={searchPlaceholder}
              prefix={<SearchOutlined />}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 250 }}
              allowClear
            />
          )}
          <Button icon={<ReloadOutlined />} onClick={() => fetchData(pagination.current, searchText)} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
            Add New
          </Button>
        </Space>
      </div>

      <Table
        columns={extendedColumns}
        dataSource={data}
        rowKey={idField}
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        size="middle"
        scroll={{ x: 'max-content' }}
      />

      <Modal
        title={editingId ? `Edit ${title}` : `Add New ${title}`}
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={() => form.submit()}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          {formFields}
          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
            getValueProps={(value) => ({ checked: value === 1 })}
            normalize={(value) => (value ? 1 : 0)}
            initialValue={1}
          >
            <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default MasterCRUD;
