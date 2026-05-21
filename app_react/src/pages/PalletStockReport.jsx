import React, { useState, useEffect } from 'react';
import { Card, Table, Form, Input, Select, Button, Tag, Typography, Row, Col, message } from 'antd';
import { SearchOutlined, ReloadOutlined, FileTextOutlined } from '@ant-design/icons';
import api from '../api/axios';

const { Text } = Typography;

const PalletStockReport = () => {
  const [stockData, setStockData] = useState([]);
  const [stockLoading, setStockLoading] = useState(false);
  const [stockPagination, setStockPagination] = useState({ current: 1, pageSize: 15, total: 0 });
  const [dropdowns, setDropdowns] = useState({ locations: [], vendors: [], pallet_types: [] });
  const [stockForm] = Form.useForm();
  const [scrollX, setScrollX] = useState(undefined);

  useEffect(() => {
    fetchDropdowns();
    fetchStockReport(1);

    const handleResize = () => {
      if (window.innerWidth < 1600) {
        setScrollX(1200);
      } else {
        setScrollX(undefined);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchDropdowns = async () => {
    try {
      const response = await api.get('/masters/dropdowns');
      if (response.data) {
        setDropdowns({
          locations: response.data.locations || [],
          vendors: response.data.vendors || [],
          pallet_types: response.data.pallet_types || []
        });
      }
    } catch (error) {
      console.error('Failed to fetch dropdowns:', error);
    }
  };

  const fetchStockReport = async (page = 1) => {
    setStockLoading(true);
    try {
      const filters = stockForm.getFieldsValue();
      const response = await api.get('/reports/pallet-stock', {
        params: {
          ...filters,
          page
        }
      });
      const resData = response.data;
      setStockData(resData.data || []);
      setStockPagination({
        current: resData.current_page,
        pageSize: resData.per_page,
        total: resData.total
      });
    } catch (error) {
      message.error('Failed to load stock report');
    } finally {
      setStockLoading(false);
    }
  };

  const handleStockTableChange = (pagination) => {
    fetchStockReport(pagination.current);
  };

  const stockColumns = [
    { title: 'PALLET CODE', dataIndex: 'pallet_code', key: 'pallet_code', width: 120 },
    { title: 'PALLET NAME', dataIndex: 'pallet_name', key: 'pallet_name', width: 160 },
    {
      title: 'PALLET TYPE',
      dataIndex: ['pallet', 'pallet_type', 'type_name'],
      key: 'pallet_type',
      width: 130,
      render: (text) => text || 'Standard'
    },
    {
      title: 'LOCATION',
      dataIndex: ['location', 'location_name'],
      key: 'location_name',
      width: 160,
      render: (text) => text || 'In-Transit / Unknown'
    },
    {
      title: 'LOCATION TYPE',
      dataIndex: ['location', 'location_type', 'type_name'],
      key: 'location_type',
      width: 140,
      render: (text) => text || '-'
    },
    {
      title: 'VENDOR',
      dataIndex: ['vendor', 'name'],
      key: 'vendor_name',
      width: 160,
      render: (text, record) => record.vendor ? `${record.vendor.name} (${record.vendor.vendor_code || ''})` : 'Plant Stock'
    },
    {
      title: 'CURRENT STOCK',
      dataIndex: 'curr_stock',
      key: 'curr_stock',
      width: 130,
      align: 'right',
      render: (val) => <Text strong style={{ color: val > 0 ? '#1890ff' : '#8c8c8c' }}>{val}</Text>
    },
    {
      title: 'IN TRANSIT',
      dataIndex: 'in_transit',
      key: 'in_transit',
      width: 120,
      align: 'right',
      render: (val) => <Text strong style={{ color: val > 0 ? '#fa8c16' : '#8c8c8c' }}>{val}</Text>
    },
    {
      title: 'DEFECTIVE',
      dataIndex: 'defective',
      key: 'defective',
      width: 120,
      align: 'right',
      render: (val) => <Text strong style={{ color: val > 0 ? '#f5222d' : '#8c8c8c' }}>{val}</Text>
    },
  ];

  return (
    <div style={{ background: '#fcfcfc', padding: '15px 25px' }}>
      <style>{`
        .filter-grid-stock {
          display: grid;
          gap: 12px;
          width: 100%;
          margin-bottom: 15px;
          align-items: end;
        }
        @media (min-width: 1200px) {
          .filter-grid-stock {
            grid-template-columns: repeat(6, 1fr);
          }
        }
        @media (max-width: 1199px) {
          .filter-grid-stock {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text strong style={{ fontSize: 18 }}>Real-Time Stock Matrix</Text>
        </div>
      </div>
      <Card bordered={false} className="enterprise-card" bodyStyle={{ padding: '20px' }}>
        <Form form={stockForm} layout="vertical" onFinish={() => fetchStockReport(1)}>
          <div className="filter-grid-stock">
            <div>
              <Form.Item name="pallet_code" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Pallet Code</span>} style={{ marginBottom: 0 }}>
                <Input placeholder="Enter code" style={{ height: 35 }} />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="pallet_name" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Pallet Name</span>} style={{ marginBottom: 0 }}>
                <Input placeholder="Enter name" style={{ height: 35 }} />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="pallet_type_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Pallet Type</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Types" allowClear style={{ height: 35 }}>
                  {dropdowns.pallet_types.map(t => (
                    <Select.Option key={t.id} value={t.id}>{t.type_name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Location</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Locations" allowClear style={{ height: 35 }}>
                  {dropdowns.locations.map(l => (
                    <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="vendor_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Vendor</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Vendors" allowClear style={{ height: 35 }}>
                  {dropdowns.vendors.map(v => (
                    <Select.Option key={v.id} value={v.id}>{v.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button icon={<ReloadOutlined />} onClick={() => { stockForm.resetFields(); fetchStockReport(1); }} style={{ height: 35, flex: 1 }}>
                Reset
              </Button>
              <Button type="primary" icon={<SearchOutlined />} htmlType="submit" style={{ background: '#000', border: 'none', height: 35, flex: 1 }}>
                Search
              </Button>
            </div>
          </div>
        </Form>
        <Table
          columns={stockColumns}
          dataSource={stockData}
          rowKey="id"
          loading={stockLoading}
          pagination={stockPagination}
          onChange={handleStockTableChange}
          scroll={scrollX ? { x: scrollX } : undefined}
          size="middle"
          components={{
            header: {
              cell: (props) => (
                <th {...props} style={{ ...props.style, backgroundColor: '#fafafa', color: '#000', fontWeight: '900', fontSize: '12px' }} />
              ),
            },
          }}
        />
      </Card>
    </div>
  );
};

export default PalletStockReport;
