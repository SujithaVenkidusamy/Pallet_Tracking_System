import React, { useState, useEffect } from 'react';
import { Table, Card, Form, Input, Select, DatePicker, Button, Space, Tag, Typography, message, Row, Col, Spin, Tabs } from 'antd';
import { SearchOutlined, ReloadOutlined, SaveOutlined, LoadingOutlined, SyncOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const InventoryManager = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [selectedRowKey, setSelectedRowKey] = useState(null);
  const [selectedReportRowKey, setSelectedReportRowKey] = useState(null);
  const [locations, setLocations] = useState([]);
  const [editingValues, setEditingValues] = useState({});
  const [filterForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('1');

  useEffect(() => {
    fetchData();
    fetchLocations();
  }, []);

  // Clear selections when switching tabs
  useEffect(() => {
    setSelectedRowKey(null);
    setSelectedReportRowKey(null);
    setEditingValues({});
  }, [activeTab]);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const response = await api.get('/inventory', { params });
      setData(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch inventory data');
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data || []);
    } catch (error) { }
  };

  const onSelectChange = (selectedRowKeys) => {
    const latestKey = selectedRowKeys[selectedRowKeys.length - 1];
    setSelectedRowKey(latestKey || null);

    if (latestKey) {
      const selectedItem = data.find(item => item.id === latestKey);
      setEditingValues({
        to_location_id: selectedItem.to_location_id,
        remarks: selectedItem.remarks || '',
        status: selectedItem.status
      });
    } else {
      setEditingValues({});
    }
  };

  const onReportSelectChange = (selectedRowKeys) => {
    const latestKey = selectedRowKeys[selectedRowKeys.length - 1];
    setSelectedReportRowKey(latestKey || null);
  };

  const handleUpdate = async () => {
    if (!selectedRowKey) {
      message.warning('Please select a row from the table first');
      return;
    }

    setUpdating(true);
    try {
      await api.put(`/inventory/${selectedRowKey}`, editingValues);
      message.success('Invoice details updated successfully');
      setSelectedRowKey(null);
      setEditingValues({});
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to update details.');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setSelectedRowKey(null);
    setEditingValues({});
    message.info('Update cancelled');
  };

  const handleInputChange = (key, value) => {
    setEditingValues(prev => ({ ...prev, [key]: value }));
  };

  const commonColumns = [
    { title: 'INV FROM DATE', dataIndex: 'inv_from_date', key: 'inv_from_date', width: 110, render: (date) => moment(date).format('DD-MM-YYYY') },
    { title: 'INV TO DATE', dataIndex: 'inv_to_date', key: 'inv_to_date', width: 110, render: (date) => moment(date).format('DD-MM-YYYY') },
    { title: 'PLANT', dataIndex: 'plant', key: 'plant', width: 70 },
    { title: 'PALLET CODE', dataIndex: ['pallet', 'pallet_code'], key: 'pallet_code', width: 110 },
    { title: 'DESCRIPTION', dataIndex: ['product', 'product_name'], key: 'product_name', width: 180 },
    { title: 'QTY', dataIndex: 'qty', key: 'qty', width: 60 },
    { title: 'UOM', dataIndex: ['product', 'uom'], key: 'uom', width: 60 },
    { title: 'CUSTOMER NAME', dataIndex: 'customer_name', key: 'customer_name', width: 130 },
    { title: 'FROM LOCATION', dataIndex: ['from_location', 'plant_location'], key: 'from_location', width: 130 },
  ];

  const managementColumns = [
    ...commonColumns,
    {
      title: 'TO LOCATION',
      dataIndex: ['to_location', 'plant_location'],
      key: 'to_location',
      width: 150,
      render: (text, record) => {
        if (record.id === selectedRowKey) {
          return (
            <Select
              size="small"
              style={{ width: '100%' }}
              value={editingValues.to_location_id}
              onChange={(val) => handleInputChange('to_location_id', val)}
              placeholder="Select Bin"
              dropdownStyle={{ zIndex: 1000 }}
            >
              {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
            </Select>
          );
        }
        return text || '-';
      }
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status, record) => {
        if (record.id === selectedRowKey) {
          return (
            <Select
              size="small"
              style={{ width: '100%' }}
              value={editingValues.status}
              onChange={(val) => handleInputChange('status', val)}
            >
              <Select.Option value="IN-TRANSIT">IN-TRANSIT</Select.Option>
              <Select.Option value="DELIVERED">DELIVERED</Select.Option>
              <Select.Option value="RECEIVED">RECEIVED</Select.Option>
              <Select.Option value="RETURNED">RETURNED</Select.Option>
            </Select>
          );
        }
        return (
          <Tag color={status === 'IN-TRANSIT' ? '#fff7e6' : '#f6ffed'} style={{ color: status === 'IN-TRANSIT' ? '#d46b08' : '#389e0d', border: '1px solid ' + (status === 'IN-TRANSIT' ? '#ffd591' : '#b7eb8f'), borderRadius: '2px', fontWeight: 'bold' }}>
            {status}
          </Tag>
        );
      }
    },
    { title: 'PALLET MODE', dataIndex: 'pallet_mode', key: 'pallet_mode', width: 110 },
    {
      title: 'REMARKS',
      dataIndex: 'remarks',
      key: 'remarks',
      width: 200,
      render: (text, record) => {
        if (record.id === selectedRowKey) {
          return (
            <Input
              size="small"
              value={editingValues.remarks}
              onChange={(e) => handleInputChange('remarks', e.target.value)}
              placeholder="Enter details"
              onClick={(e) => e.stopPropagation()}
            />
          );
        }
        return text || '-';
      }
    },
  ];

  const reportColumns = [
    ...commonColumns,
    { title: 'TO LOCATION', dataIndex: ['to_location', 'plant_location'], key: 'to_location_report', width: 130 },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status_report',
      width: 120,
      render: (status) => (
        <Tag color={status === 'IN-TRANSIT' ? '#fff7e6' : '#f6ffed'} style={{ color: status === 'IN-TRANSIT' ? '#d46b08' : '#389e0d', border: '1px solid ' + (status === 'IN-TRANSIT' ? '#ffd591' : '#b7eb8f'), borderRadius: '2px', fontWeight: 'bold' }}>
          {status}
        </Tag>
      )
    },
    { title: 'PALLET MODE', dataIndex: 'pallet_mode', key: 'pallet_mode_report', width: 110 },
    { title: 'REMARKS', dataIndex: 'remarks', key: 'remarks_report', width: 200 },
  ];

  const items = [
    {
      key: '1',
      label: 'Inventory Management',
      children: (
        <div style={{ marginTop: 10 }}>
          <Table
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys: selectedRowKey ? [selectedRowKey] : [],
              onChange: onSelectChange,
              hideSelectAll: true,
              columnTitle: 'SELECT',
            }}
            columns={managementColumns}
            dataSource={data}
            rowKey="id"
            loading={loading}
            size="middle"
            pagination={{ pageSize: 10 }}
            components={{
              header: {
                cell: (props) => (
                  <th {...props} style={{ ...props.style, backgroundColor: '#fafafa', color: '#000', fontWeight: '900', fontSize: '12px' }} />
                ),
              },
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, gap: 10 }}>
            <Button onClick={handleCancel} style={{ borderRadius: '2px', height: 32, padding: '0 20px', fontSize: '13px', fontWeight: '500', border: '1px solid #d9d9d9', background: '#f5f5f5' }}>
              Cancel
            </Button>
            <Button type="primary" onClick={handleUpdate} loading={updating} icon={<SyncOutlined spin={updating} />} style={{ background: '#000', border: 'none', borderRadius: '2px', height: 32, padding: '0 20px', fontSize: '13px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }} disabled={!selectedRowKey}>
              Update List
            </Button>
          </div>
        </div>
      ),
    },
    {
      key: '2',
      label: 'Invoice Report',
      children: (
        <div style={{ marginTop: 10 }}>
          <Table
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys: selectedReportRowKey ? [selectedReportRowKey] : [],
              onChange: onReportSelectChange,
              hideSelectAll: true,
              columnTitle: 'SELECT',
            }}
            columns={reportColumns}
            dataSource={data}
            rowKey="id"
            loading={loading}
            size="middle"
            pagination={{ pageSize: 10 }}
            components={{
              header: {
                cell: (props) => (
                  <th {...props} style={{ ...props.style, backgroundColor: '#fafafa', color: '#000', fontWeight: '900', fontSize: '12px' }} />
                ),
              },
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ background: '#fcfcfc', padding: '15px 25px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text strong style={{ fontSize: 18 }}>Inventory Manager</Text>
          <Text type="secondary" style={{ fontSize: 10 }}></Text>
        </div>
        <Space size="middle">
          <Button icon={<ReloadOutlined />} onClick={() => fetchData()} loading={loading}>Refresh</Button>
        </Space>
      </div>

      <Card
        className="enterprise-card"
        bodyStyle={{ padding: '20px' }}
      >
        <div style={{ marginBottom: 20 }}>
          <Text strong style={{ fontSize: 16, color: '#000' }}>
            {activeTab === '1' ? 'Invoice Details' : 'Invoice Report'}
          </Text>
        </div>

        <Form form={filterForm} layout="vertical" onFinish={(v) => fetchData(v)}>
          <div style={{ display: 'flex', gap: 20, width: '100%' }}>
            <div style={{ flex: 1 }}>
              <Form.Item name="from_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Invoice From Date</span>}>
                <DatePicker style={{ width: '100%', height: 35 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div style={{ flex: 1 }}>
              <Form.Item name="to_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Invoice To Date</span>}>
                <DatePicker style={{ width: '100%', height: 35 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div style={{ flex: 1 }}>
              <Form.Item name="from_location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>From Location</span>}>
                <Select placeholder="All Locations" style={{ height: 35 }}>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
                </Select>
              </Form.Item>
            </div>
            <div style={{ flex: 1 }}>
              <Form.Item name="to_location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>To Location</span>}>
                <Select placeholder="All Locations" style={{ height: 35 }}>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
                </Select>
              </Form.Item>
            </div>
            <div style={{ flex: 1.2 }}>
              <Form.Item label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Customer Code</span>}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Form.Item name="customer_code" noStyle>
                    <Input placeholder="Enter code" style={{ height: 35, borderRadius: '2px' }} />
                  </Form.Item>
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={() => filterForm.submit()}
                    style={{
                      background: '#000',
                      border: 'none',
                      borderRadius: '2px',
                      height: 35,
                      width: 45,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  />
                </div>
              </Form.Item>
            </div>
          </div>
        </Form>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={items}
          style={{ marginTop: 10 }}
          tabBarStyle={{ marginBottom: 20 }}
        />
      </Card>
    </div>
  );
};

export default InventoryManager;
