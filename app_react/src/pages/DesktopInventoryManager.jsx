import React, { useState, useEffect } from 'react';
import { Table, Card, Form, Input, Select, DatePicker, Button, Space, Tag, Typography, message } from 'antd';
import { SearchOutlined, ReloadOutlined, SyncOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const DesktopInventoryManager = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [selectedRowKey, setSelectedRowKey] = useState(null);
  const [locations, setLocations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [editingValues, setEditingValues] = useState({});
  const [filterForm] = Form.useForm();

  const [scrollX, setScrollX] = useState(undefined);

  useEffect(() => {
    fetchData();
    fetchDropdowns();

    const handleResize = () => {
      if (window.innerWidth < 1600) {
        setScrollX(1500);
      } else {
        setScrollX(undefined);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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

  const fetchDropdowns = async () => {
    try {
      const response = await api.get('/masters/dropdowns');
      if (response.data) {
        setLocations(response.data.locations || []);
        setVendors(response.data.vendors || []);
      }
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
        status: 'IN-TRANSIT' // defaults to IN-TRANSIT on update
      });
    } else {
      setEditingValues({});
    }
  };

  const handleUpdate = async () => {
    if (!selectedRowKey) {
      message.warning('Please select a row from the table first');
      return;
    }

    setUpdating(true);
    try {
      await api.put(`/inventory/${selectedRowKey}`, editingValues);
      message.success('Dispatch created successfully');
      setSelectedRowKey(null);
      setEditingValues({});
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to dispatch pallet.');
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
    {
      title: 'REFERENCE NO',
      key: 'reference_no',
      width: 155,
      render: (_, record) => {
        const isVendorToVendor = record.from_location?.location_type?.type_name === 'Vendor';
        if (isVendorToVendor) {
          return <span>DC: <Text strong style={{ color: '#096dd9' }}>{record.dc_no || '-'}</Text></span>;
        }
        return <span>INV: <Text strong style={{ color: '#52c41a' }}>{record.invoice_no || '-'}</Text></span>;
      }
    },
    { title: 'INVOICE DATE', dataIndex: 'invoice_date', key: 'invoice_date', width: 110, render: (date) => moment(date).format('DD-MM-YYYY') },
    { title: 'PLANT', dataIndex: 'plant', key: 'plant', width: 70 },
    { title: 'PALLET CODE', dataIndex: ['pallet', 'pallet_code'], key: 'pallet_code', width: 110 },
    { title: 'DESCRIPTION', dataIndex: ['product', 'product_name'], key: 'product_name', width: 180 },
    { title: 'QTY', dataIndex: 'qty', key: 'qty', width: 60 },
    { title: 'UOM', dataIndex: ['product', 'uom'], key: 'uom', width: 60 },
    { title: 'CUSTOMER NAME', dataIndex: 'customer_name', key: 'customer_name', width: 130 },
    { title: 'FROM LOCATION', dataIndex: ['from_location', 'location_name'], key: 'from_location', width: 130 },
  ];

  const managementColumns = [
    ...commonColumns,
    {
      title: 'TO LOCATION',
      dataIndex: ['to_location', 'location_name'],
      key: 'to_location',
      width: 150,
      render: (text, record) => {
        if (record.id === selectedRowKey) {
          return (
            <Select
              size="small"
              style={{ width: '100%' }}
              value={editingValues.to_location_id}
              onChange={(val) => {
                handleInputChange('to_location_id', val);
              }}
              placeholder="Select Location"
              dropdownStyle={{ zIndex: 1000 }}
            >
              {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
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
      render: (status) => (
        <Tag color={status === 'IN-TRANSIT' ? '#fff7e6' : '#f6ffed'} style={{ color: status === 'IN-TRANSIT' ? '#d46b08' : '#389e0d', border: '1px solid ' + (status === 'IN-TRANSIT' ? '#ffd591' : '#b7eb8f'), borderRadius: '2px', fontWeight: 'bold' }}>
          {status}
        </Tag>
      )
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

  return (
    <div style={{ background: '#fcfcfc', padding: '15px 25px' }}>
      <style>{`
        .filter-grid-inv {
          display: grid;
          gap: 12px;
          width: 100%;
          margin-bottom: 15px;
          align-items: end;
        }
        @media (min-width: 1000px) {
          .filter-grid-inv {
            grid-template-columns: repeat(5, 1fr);
          }
        }
        @media (max-width: 999px) {
          .filter-grid-inv {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text strong style={{ fontSize: 18 }}>Inventory Manager</Text>
        </div>
        <Space size="middle">
          <Button icon={<ReloadOutlined />} onClick={() => {
            filterForm.resetFields();
            fetchData();
          }} loading={loading}>Refresh</Button>
        </Space>
      </div>

      <Card
        className="enterprise-card"
        bodyStyle={{ padding: '20px' }}
      >
        <div style={{ marginBottom: 20 }}>
          <Text strong style={{ fontSize: 16, color: '#000' }}>
            Invoice / DC Details
          </Text>
        </div>

        <Form
          form={filterForm}
          layout="vertical"
          onFinish={(v) => {
            const params = {
              ...v,
              from_date: v.from_date ? v.from_date.format('YYYY-MM-DD') : undefined,
              to_date: v.to_date ? v.to_date.format('YYYY-MM-DD') : undefined,
            };
            fetchData(params);
          }}
        >
          <div className="filter-grid-inv">
            <div>
              <Form.Item name="from_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>From Date</span>} style={{ marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 35 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="to_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>To Date</span>} style={{ marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 35 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="from_location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>From Location</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Locations" style={{ height: 35 }}>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="to_location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>To Location</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Locations" style={{ height: 35 }}>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Search Ref / Pallet / Cust</span>} style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Form.Item name="search" noStyle>
                    <Input placeholder="Enter search term" style={{ height: 35, borderRadius: '2px' }} />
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

        <div style={{ marginTop: 20 }}>
          <Table
            rowSelection={{
              type: 'checkbox',
              selectedRowKeys: selectedRowKey ? [selectedRowKey] : [],
              onChange: onSelectChange,
              hideSelectAll: true,
              columnTitle: 'SELECT',
              getCheckboxProps: (record) => ({
                disabled: record.status === 'DELIVERED',
                name: record.invoice_no || record.dc_no,
              }),
            }}
            columns={managementColumns}
            dataSource={data}
            rowKey="id"
            loading={loading}
            size="middle"
            pagination={{ pageSize: 10 }}
            scroll={scrollX ? { x: scrollX } : undefined}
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
              Update
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DesktopInventoryManager;
