import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Form, Select, InputNumber, message, Typography, Popconfirm, Spin } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import api from '../../api/axios';

const { Title } = Typography;

const PalletStockMaster = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 15, total: 0 });
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [dropdowns, setDropdowns] = useState({ locations: [], pallets: [], vendors: [] });

  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isAddMode = location.pathname.endsWith('/add');
  const isEditMode = !!params.id;
  const isFormMode = isAddMode || isEditMode;

  const fetchDropdowns = async () => {
    try {
      const response = await api.get('/masters/dropdowns');
      if (response.data) {
        setDropdowns({
          locations: response.data.locations || [],
          pallets: response.data.pallets || [],
          vendors: response.data.vendors || [],
        });
      }
    } catch (error) {
      console.error('Failed to fetch dropdowns:', error);
    }
  };

  const fetchData = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get('/pallet-stocks', {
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
      message.error('Failed to fetch pallet stock data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFormMode) {
      fetchData();
    }
    fetchDropdowns();
  }, [fetchData, isFormMode]);

  useEffect(() => {
    if (isEditMode) {
      const loadRecord = async () => {
        setFormLoading(true);
        try {
          const response = await api.get(`/pallet-stocks/${params.id}`);
          const record = response.data;
          form.setFieldsValue({
            pallet_id: record.pallet_id,
            location_id: record.location_id,
            vendor_id: record.vendor_id,
            curr_stock: record.curr_stock,
            in_transit: record.in_transit,
            defective: record.defective,
          });
        } catch (error) {
          message.error('Failed to load pallet stock details');
          navigate('/masters/pallet-stocks');
        } finally {
          setFormLoading(false);
        }
      };
      loadRecord();
    } else if (isAddMode) {
      form.resetFields();
      form.setFieldsValue({ curr_stock: 0, in_transit: 0, defective: 0 });
    }
  }, [isEditMode, isAddMode, params.id, form, navigate]);

  const handleSearch = (value) => {
    setSearchText(value);
    fetchData(1, value);
  };

  const handleTableChange = (newPagination) => {
    fetchData(newPagination.current, searchText);
  };

  const onFinish = async (values) => {
    try {
      if (isEditMode) {
        await api.put(`/pallet-stocks/${params.id}`, values);
        message.success('Pallet stock updated successfully');
      } else {
        await api.post('/pallet-stocks', values);
        message.success('Pallet stock created successfully');
      }
      navigate('/masters/pallet-stocks');
    } catch (error) {
      message.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/pallet-stocks/${id}`);
      message.success('Pallet stock deleted successfully');
      fetchData(pagination.current, searchText);
    } catch (error) {
      message.error('Failed to delete pallet stock');
    }
  };

  const columns = [
    {
      title: 'Pallet Code',
      dataIndex: ['pallet', 'pallet_code'],
      key: 'pallet_code',
      render: (code, record) => code || record.pallet_code
    },
    {
      title: 'Pallet Name',
      dataIndex: ['pallet', 'pallet_name'],
      key: 'pallet_name',
      render: (name, record) => name || record.pallet_name
    },
    {
      title: 'Location',
      dataIndex: ['location', 'location_name'],
      key: 'location',
      render: (text) => text || <span style={{ color: '#8c8c8c', fontStyle: 'italic' }}>Plant / N/A</span>
    },
    {
      title: 'Vendor',
      dataIndex: ['vendor', 'name'],
      key: 'vendor',
      render: (text) => text || <span style={{ color: '#8c8c8c' }}>-</span>
    },
    {
      title: 'Current Stock',
      dataIndex: 'curr_stock',
      key: 'curr_stock',
      render: (val) => <strong>{val}</strong>
    },
    {
      title: 'In Transit',
      dataIndex: 'in_transit',
      key: 'in_transit'
    },
    {
      title: 'Defective',
      dataIndex: 'defective',
      key: 'defective',
      render: (val) => val > 0 ? <span style={{ color: '#cf1322', fontWeight: 'bold' }}>{val}</span> : val
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="middle">
          <Button type="text" icon={<EditOutlined />} onClick={() => navigate(`/masters/pallet-stocks/edit/${record.id}`)} />
          <Popconfirm title="Are you sure to delete this stock entry?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (isFormMode) {
    return (
      <Card bordered={false} className="master-card">
        <Spin spinning={formLoading}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 16 }}>
            <Button onClick={() => navigate('/masters/pallet-stocks')}>Back</Button>
            <Title level={4} style={{ margin: 0 }}>
              {isEditMode ? 'Edit Pallet Stock' : 'Add New Pallet Stock'}
            </Title>
          </div>
          <Form form={form} layout="vertical" onFinish={onFinish} style={{ maxWidth: 600 }}>
            <Form.Item name="pallet_id" label="Pallet" rules={[{ required: true, message: 'Please select a pallet' }]}>
              <Select
                placeholder="Select Pallet"
                disabled={isEditMode}
                showSearch
                optionFilterProp="children"
                onChange={(value) => {
                  const selectedPallet = dropdowns.pallets.find(p => p.id === value);
                  if (selectedPallet && selectedPallet.location_id) {
                    form.setFieldsValue({ location_id: selectedPallet.location_id });
                  }
                }}
              >
                {dropdowns.pallets.map(p => (
                  <Select.Option key={p.id} value={p.id}>{p.pallet_code}</Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item name="location_id" label="Location">
              <Select placeholder="Select Location" disabled={isEditMode} allowClear showSearch optionFilterProp="children">
                {dropdowns.locations.map(l => (
                  <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item name="vendor_id" label="Vendor">
              <Select placeholder="Select Vendor" disabled={isEditMode} allowClear showSearch optionFilterProp="children">
                {dropdowns.vendors.map(v => (
                  <Select.Option key={v.id} value={v.id}>{v.name} ({v.vendor_code})</Select.Option>
                ))}
              </Select>
            </Form.Item>

            <div style={{ display: 'flex', gap: 16 }}>
              <Form.Item name="curr_stock" label="Current Stock" rules={[{ required: true, message: 'Required' }]} style={{ flex: 1 }}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="in_transit" label="In Transit" rules={[{ required: true, message: 'Required' }]} style={{ flex: 1 }}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="defective" label="Defective" rules={[{ required: true, message: 'Required' }]} style={{ flex: 1 }}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </div>

            <Form.Item style={{ marginTop: 24 }}>
              <Space>
                <Button type="primary" htmlType="submit">
                  {isEditMode ? 'Update' : 'Save'}
                </Button>
                <Button onClick={() => navigate('/masters/pallet-stocks')}>
                  Cancel
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    );
  }

  return (
    <Card bordered={false} className="master-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Pallet Stock Master</Title>
        <Space>
          <Input
            placeholder="Search by pallet or location..."
            prefix={<SearchOutlined />}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Button icon={<ReloadOutlined />} onClick={() => fetchData(pagination.current, searchText)} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/masters/pallet-stocks/add')}>
            Add New Stock
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        size="middle"
        scroll={{ x: 'max-content' }}
        components={{
          header: {
            cell: (props) => (
              <th {...props} style={{ ...props.style, backgroundColor: '#fafafa', color: '#000', fontWeight: '900', fontSize: '12px' }} />
            ),
          },
        }}
      />
    </Card>
  );
};

export default PalletStockMaster;
