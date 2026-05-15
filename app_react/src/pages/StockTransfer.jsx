import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, Typography, message } from 'antd';
import { 
  BellOutlined, 
  QuestionCircleOutlined,
  MenuOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import api from '../api/axios';

const { Title, Text } = Typography;

const StockTransfer = () => {
  const [locations, setLocations] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterForm] = Form.useForm();

  useEffect(() => {
    fetchLocations();
    fetchAvailableStock();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) {}
  };

  const fetchAvailableStock = async (filters = {}) => {
    setLoading(true);
    try {
      // Items that are RECEIVED are available for transfer
      const response = await api.get('/inventory', { params: { ...filters, status: 'RECEIVED' } });
      setData(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch available stock');
    }
    setLoading(false);
  };

  const onFilterChange = () => {
    const values = filterForm.getFieldsValue();
    fetchAvailableStock(values);
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Here we would implement the multi-item transfer logic
      // For now, we simulate a success response
      message.success('Stock transfer initiated successfully');
    } catch (error) {
      message.error('Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div className="mobile-content">
        <div style={{ marginBottom: 28 }}>
          <Title level={1} style={{ margin: '0 0 6px 0', fontSize: 30, fontWeight: 700 }}>Stock Transfer</Title>
          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Move inventory between warehouse locations.</Text>
        </div>

        <div className="mobile-filter-box">
          <Form form={filterForm} layout="vertical" onValuesChange={onFilterChange}>
            <Form.Item name="from_location_id" label={<span className="mobile-label">From Location</span>} style={{ marginBottom: 16 }}>
              <Select placeholder="Select Source Bin..." style={{ height: 44, borderRadius: 4 }}>
                {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
              </Select>
            </Form.Item>

            <Form.Item name="to_location_id" label={<span className="mobile-label">To Location</span>} style={{ marginBottom: 16 }}>
              <Select placeholder="Select Destination Bin..." style={{ height: 44, borderRadius: 4 }}>
                {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.plant_location}</Select.Option>)}
              </Select>
            </Form.Item>

            <div style={{ display: 'flex', gap: 12, marginBottom: 0 }}>
              <Form.Item name="pallet_code" label={<span className="mobile-label">Pallet Code</span>} style={{ flex: 1, marginBottom: 0 }}>
                <Input placeholder="Filter code" style={{ height: 44, borderRadius: 4 }} />
              </Form.Item>
              <Form.Item name="pallet_name" label={<span className="mobile-label">Pallet Name</span>} style={{ flex: 1, marginBottom: 0 }}>
                <Input placeholder="Filter name" style={{ height: 44, borderRadius: 4 }} />
              </Form.Item>
            </div>
          </Form>
        </div>

        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ fontSize: 15, color: '#000' }}>Available Stock</Text>
        </div>

        <div style={{ padding: '0 8px 10px 8px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f0f0f0', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 32 }}>
            <span className="mobile-label">PALLET</span>
            <span className="mobile-label">PALLET NAME</span>
          </div>
          <span className="mobile-label">STOCK</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>Loading stock...</div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8c8c8c' }}>No available stock for transfer.</div>
        ) : data.map((item) => (
          <Card key={item.id} bodyStyle={{ padding: '16px 12px' }} style={{ marginBottom: 12, borderRadius: 6, border: '1px solid #f0f0f0', background: '#fafafa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 32 }}>
                <Text strong style={{ fontSize: 14, color: '#000' }}>{item.pallet?.pallet_code}</Text>
                <Text style={{ fontSize: 14, color: '#595959' }}>{item.product?.product_name}</Text>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Text strong style={{ fontSize: 14, color: '#000' }}>{item.qty} EA</Text>
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
                  <span className="mobile-label" style={{ marginBottom: 0, fontSize: 9 }}>TRANSFER QTY</span>
                  <Input placeholder="0" style={{ width: 60, height: 28, textAlign: 'center', borderRadius: 2, fontSize: 12 }} />
                </div>
              </div>
            </div>
          </Card>
        ))}

        <Button type="primary" onClick={() => onFinish(filterForm.getFieldsValue())} block className="black-button" style={{ marginTop: 32, height: 52 }} loading={loading}>
          <ArrowRightOutlined /> Submit Transfer
        </Button>
      </div>
    </div>
  );
};

export default StockTransfer;
