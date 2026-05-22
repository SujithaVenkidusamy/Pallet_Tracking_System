import React, { useState, useEffect } from 'react';
import { Table, Card, Form, Input, Select, DatePicker, Button, Space, Tag, Typography, Row, Col } from 'antd';
import { SearchOutlined, ReloadOutlined, FilePdfOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const PalletStatusView = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [filterForm] = Form.useForm();

  const [scrollX, setScrollX] = useState(undefined);

  useEffect(() => {
    fetchData();
    fetchLocations();

    const handleResize = () => {
      if (window.innerWidth < 1600) {
        setScrollX(1420);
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
    } catch (error) { }
    setLoading(false);
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) { }
  };

  const columns = [
    { title: 'INVOICE DATE', dataIndex: 'invoice_date', key: 'invoice_date', width: 110, render: (date) => moment(date).format('DD-MM-YYYY') },
    { title: 'PLANT', dataIndex: 'plant', key: 'plant', width: 70 },
    { title: 'PALLET CODE', dataIndex: ['pallet', 'pallet_code'], key: 'pallet_code', width: 110 },
    { title: 'DESCRIPTION', dataIndex: ['product', 'product_name'], key: 'product_name', width: 180 },
    { title: 'QTY', dataIndex: 'qty', key: 'qty', width: 60 },
    { title: 'UOM', dataIndex: ['product', 'uom'], key: 'uom', width: 60 },
    { title: 'CUSTOMER NAME', dataIndex: 'customer_name', key: 'customer_name', width: 130 },
    { title: 'FROM LOCATION', dataIndex: ['from_location', 'location_name'], key: 'from_location', width: 130 },
    { title: 'TO LOCATION', dataIndex: ['to_location', 'location_name'], key: 'to_location', width: 130 },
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
    { title: 'REMARKS', dataIndex: 'remarks', key: 'remarks', width: 200 },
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
          <Text strong style={{ fontSize: 18 }}>Invoice Report</Text>
          <Text type="secondary" style={{ fontSize: 10 }}></Text>
        </div>
        <Space size="middle">
          <Button icon={<ReloadOutlined />} onClick={() => fetchData()}>Refresh</Button>
          <Button icon={<FilePdfOutlined />} type="dashed">Export PDF</Button>
        </Space>
      </div>

      <Card title={<span style={{ fontSize: 15, fontWeight: 'bold' }}>Invoice Details</span>} className="enterprise-card" bodyStyle={{ padding: '20px' }}>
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
              <Form.Item name="from_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Invoice From Date</span>} style={{ marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 35 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="to_date" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Invoice To Date</span>} style={{ marginBottom: 0 }}>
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
              <Form.Item label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Customer Code</span>} style={{ marginBottom: 0 }}>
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

        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          size="middle"
          pagination={{ pageSize: 10 }}
          style={{ marginTop: 10 }}
          scroll={scrollX ? { x: scrollX } : undefined}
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

export default PalletStatusView;
