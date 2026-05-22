import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, Typography, message, Modal } from 'antd';
import {
  CheckCircleOutlined,
  BellOutlined,
  UserOutlined,
  InboxOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title, Text } = Typography;

const MobileReceipt = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [filterForm] = Form.useForm();

  useEffect(() => {
    fetchPending();
    fetchLocations();
  }, []);

  const fetchPending = async (filters = {}) => {
    setLoading(true);
    try {
      const response = await api.get('/inventory', { params: { ...filters, status: 'IN-TRANSIT' } });
      setData(response.data.data || []);
    } catch (error) {
      message.error('Failed to fetch pending items');
    }
    setLoading(false);
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) { }
  };

  const handleAcknowledge = (id, values) => {
    Modal.confirm({
      centered: true,
      title: 'Confirm Acknowledgment',
      icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
      content: `Are you sure you want to acknowledge receipt of ${values.received_qty} pallets?`,
      okText: 'Confirm',
      cancelText: 'Cancel',
      okButtonProps: {
        style: {
          background: '#000000',
          borderColor: '#000000',
          color: '#ffffff',
          borderRadius: '4px',
          fontWeight: '600'
        }
      },
      cancelButtonProps: {
        style: {
          borderRadius: '4px'
        }
      },
      onOk: async () => {
        try {
          await api.put(`/inventory/${id}`, { ...values, status: 'DELIVERED' });
          message.success('Item acknowledged successfully');
          fetchPending();
        } catch (error) {
          message.error(error.response?.data?.message || 'Acknowledgement failed');
        }
      }
    });
  };

  const onFilterChange = () => {
    const values = filterForm.getFieldsValue();
    const params = {
      ...values,
      from_date: values.from_date ? values.from_date.format('YYYY-MM-DD') : undefined,
      to_date: values.to_date ? values.to_date.format('YYYY-MM-DD') : undefined,
    };
    fetchPending(params);
  };

  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div className="mobile-content">
        <div style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Good morning,</Text>
          <Title level={1} style={{ margin: '2px 0 20px 0', fontSize: 32, fontWeight: 700 }}>Welcome, Vendor</Title>

          <Text strong style={{ fontSize: 18, color: '#000', display: 'block', marginBottom: 4 }}>Pending Acknowledgments</Text>
          <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Enter received quantities for incoming materials.</Text>
        </div>

        <div className="mobile-filter-box">
          <Form form={filterForm} layout="vertical" onValuesChange={onFilterChange}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <Form.Item name="to_location_id" label={<span className="mobile-label">YOUR LOCATION</span>} style={{ flex: 1, marginBottom: 0 }}>
                <Select placeholder="All" style={{ height: 42, borderRadius: 4 }}>
                  <Select.Option value="">All</Select.Option>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="from_location_id" label={<span className="mobile-label">FROM LOCATION</span>} style={{ flex: 1, marginBottom: 0 }}>
                <Select placeholder="All" style={{ height: 42, borderRadius: 4 }}>
                  <Select.Option value="">All</Select.Option>
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                </Select>
              </Form.Item>
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <Form.Item name="from_date" label={<span className="mobile-label">FROM DATE</span>} style={{ flex: 1, marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 42, borderRadius: 4 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
              <Form.Item name="to_date" label={<span className="mobile-label">TO DATE</span>} style={{ flex: 1, marginBottom: 0 }}>
                <DatePicker style={{ width: '100%', height: 42, borderRadius: 4 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <Form.Item name="pallet_code" label={<span className="mobile-label">PALLET CODE</span>} style={{ marginBottom: 0 }}>
              <Input placeholder="e.g. AL-001" style={{ height: 42, borderRadius: 4 }} />
            </Form.Item>
          </Form>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>Loading items...</div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8c8c8c' }}>No pending acknowledgments found.</div>
        ) : data.map(item => (
          <Card key={item.id} bodyStyle={{ padding: 0 }} style={{ marginBottom: 20, borderRadius: 12, border: '1px solid #f0f0f0', overflow: 'hidden' }}>
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <InboxOutlined style={{ fontSize: 24, color: '#000', marginTop: 2 }} />
                <div>
                  <Text strong style={{ fontSize: 15, color: '#000', display: 'block' }}>Invoice Date : {moment(item.invoice_date).format('DD-MM-YYYY')}</Text>
                </div>
              </div>
            </div>

            <div className="gray-card-box" style={{ margin: '0 20px 20px 20px', display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 11, color: '#595959' }}>FROM LOCATION: <Text strong style={{ fontSize: 11, color: '#000' }}>{item.from_location?.location_name}</Text></Text>
              <Text style={{ fontSize: 11, color: '#595959' }}>PALLET CODE: <Text strong style={{ fontSize: 11, color: '#000' }}>{item.pallet?.pallet_code}</Text></Text>
            </div>

            <div style={{ padding: '0 20px 20px 20px' }}>
              <div style={{ marginBottom: 20 }}>
                <span className="mobile-label">PALLET NAME</span>
                <Text strong style={{ fontSize: 18, color: '#000', display: 'block', marginTop: 4 }}>{item.product?.product_name}</Text>
              </div>

              <Form layout="vertical" onFinish={(v) => handleAcknowledge(item.id, v)}>
                <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
                  <div style={{ flex: 1 }}>
                    <span className="mobile-label">ORDERED QTY</span>
                    <Text strong style={{ fontSize: 24, color: '#000', display: 'block', marginTop: 4 }}>{item.qty}</Text>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Form.Item name="received_qty" label={<span className="mobile-label">RECEIVED QTY</span>} initialValue={item.qty} style={{ marginBottom: 0 }}>
                      <Input type="number" style={{ height: 42, borderRadius: 4 }} />
                    </Form.Item>
                  </div>
                </div>
                <Form.Item name="remarks" label={<span className="mobile-label">REMARKS</span>} style={{ marginBottom: 20 }}>
                  <Input placeholder="Optional notes" style={{ height: 42, borderRadius: 4 }} />
                </Form.Item>
                <Button type="primary" htmlType="submit" block className="black-button">
                  <CheckCircleOutlined /> Acknowledge Item
                </Button>
              </Form>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MobileReceipt;
