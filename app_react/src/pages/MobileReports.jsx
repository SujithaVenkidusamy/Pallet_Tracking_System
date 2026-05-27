import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, Typography, Table, Badge, message } from 'antd';
import {
  MenuOutlined,
  UserOutlined,
  SearchOutlined,
  DownOutlined
} from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const MobileReports = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [filterForm] = Form.useForm();

  useEffect(() => {
    fetchReports();
    fetchLocations();
  }, []);

  const fetchReports = async (filters = {}) => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        location_id: filters.from_location_id || undefined,
      };
      const response = await api.get('/reports/pallet-stock', { params });
      const rawData = response.data?.data || response.data || [];
      const list = Array.isArray(rawData) ? rawData : (rawData.data || []);
      const formattedData = list.map(item => ({
        key: item.id,
        code: item.pallet_code || item.pallet?.pallet_code,
        name: item.pallet_name || item.pallet?.pallet_name,
        curr_stock: item.curr_stock || 0,
        in_transit: item.in_transit || 0
      }));
      setData(formattedData);
    } catch (error) {
      message.error('Failed to fetch reports');
    }
    setLoading(false);
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) {}
  };

  const onFilterChange = () => {
    const values = filterForm.getFieldsValue();
    const params = {
      ...values,
      from_date: values.from_date ? values.from_date.format('YYYY-MM-DD') : undefined,
      to_date: values.to_date ? values.to_date.format('YYYY-MM-DD') : undefined,
    };
    fetchReports(params);
  };

  const columns = [
    {
      title: <span className="mobile-label">PALLET CODE</span>,
      dataIndex: 'code',
      key: 'code',
      render: (text) => <Text strong style={{ fontSize: 14, color: '#000' }}>{text}</Text>
    },
    {
      title: <span className="mobile-label">PALLET NAME</span>,
      dataIndex: 'name',
      key: 'name',
      render: (text) => <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{text}</Text>
    },
    {
      title: <span className="mobile-label" style={{ textAlign: 'right', display: 'block' }}>STOCK QTY</span>,
      dataIndex: 'curr_stock',
      key: 'curr_stock',
      align: 'right',
      render: (text) => <Text strong style={{ fontSize: 14, color: '#000' }}>{text}</Text>
    },
    {
      title: <span className="mobile-label" style={{ textAlign: 'right', display: 'block' }}>IN-TRANSIT</span>,
      dataIndex: 'in_transit',
      key: 'in_transit',
      align: 'right',
      render: (text) => <Text strong style={{ fontSize: 14, color: '#d46b08' }}>{text || 0}</Text>
    },
  ];

  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div className="mobile-content">
        <div style={{ marginBottom: 16 }}>
          <Title level={1} style={{ margin: '0 0 6px 0', fontSize: 30, fontWeight: 700 }}>Customer Reports</Title>
          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Real-time inventory and receipt logs for your locations.</Text>
        </div>

        <div className="mobile-filter-box">
          <Form form={filterForm} layout="vertical" onValuesChange={onFilterChange}>
            <Form.Item name="from_location_id" label={<span className="mobile-label">Location</span>} style={{ marginBottom: 12 }}>
              <Select placeholder="All Locations" style={{ height: 44, borderRadius: 4 }}>
                <Select.Option value="">All Locations</Select.Option>
                {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
              </Select>
            </Form.Item>

            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <Form.Item name="from_date" label={<span className="mobile-label">Invoice From Date</span>} style={{ flex: 1, marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 44, borderRadius: 4 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
              <Form.Item name="to_date" label={<span className="mobile-label">Invoice To Date</span>} style={{ flex: 1, marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 44, borderRadius: 4 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>

            <Form.Item name="pallet_code" label={<span className="mobile-label">Pallet Code</span>} style={{ marginBottom: 0 }}>
              <Input placeholder="MC-9902" suffix={<SearchOutlined style={{ color: '#bfbfbf' }} />} style={{ height: 44, borderRadius: 4 }} />
            </Form.Item>
          </Form>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text strong style={{ fontSize: 18, color: '#000' }}>Recent Reports</Text>
          <Badge count={`${data.length} RECORDS`} style={{ backgroundColor: '#f0f0f0', color: '#8c8c8c', boxShadow: 'none', border: 'none', borderRadius: 12 }} />
        </div>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false}
          size="small"
          style={{ border: '1px solid #f0f0f0', borderRadius: 4, overflow: 'hidden' }}
          components={{
            header: {
              cell: (props) => (
                <th {...props} style={{ ...props.style, background: '#fafafa', padding: '12px 8px' }} />
              ),
            },
          }}
        />

        <Button block style={{
          marginTop: 20,
          height: 48,
          borderRadius: 4,
          color: '#595959',
          fontWeight: 600,
          fontSize: 13,
          border: '1px solid #d9d9d9',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8
        }}>
          SHOW MORE RECORDS <DownOutlined style={{ fontSize: 12 }} />
        </Button>
      </div>
    </div>
  );
};

export default MobileReports;
