import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, Tag, Typography, message, Space, Drawer } from 'antd';
import { SearchOutlined, ReloadOutlined, SyncOutlined, ArrowRightOutlined, InfoCircleOutlined, FilterOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const MobileInventoryManager = () => {
  const { user } = useAuth();
  const isVendor = user?.role?.role_code === 'VENDOR';

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [locations, setLocations] = useState([]);
  const [editingValues, setEditingValues] = useState({});
  const [filterForm] = Form.useForm();
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  useEffect(() => {
    fetchData();
    fetchLocations();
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

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) { }
  };

  const handleSelectCard = (item) => {
    if (isVendor) return; // Vendors cannot edit status / dispatch from here
    if (item.status === 'DELIVERED') return; // Cannot edit delivered items
    
    if (selectedItem?.id === item.id) {
      setSelectedItem(null);
      setEditingValues({});
    } else {
      setSelectedItem(item);
      setEditingValues({
        to_location_id: item.to_location_id,
        remarks: item.remarks || '',
        status: 'IN-TRANSIT'
      });
    }
  };

  const handleInputChange = (key, value) => {
    setEditingValues(prev => ({ ...prev, [key]: value }));
  };

  const handleUpdate = async (e) => {
    e.stopPropagation();
    if (!selectedItem) return;

    setUpdating(true);
    try {
      await api.put(`/inventory/${selectedItem.id}`, editingValues);
      message.success('Dispatch created successfully');
      setSelectedItem(null);
      setEditingValues({});
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to dispatch pallet.');
    } finally {
      setUpdating(false);
    }
  };

  const handleApplyFilters = () => {
    const values = filterForm.getFieldsValue();
    const params = {
      ...values,
      from_date: values.from_date ? values.from_date.format('YYYY-MM-DD') : undefined,
      to_date: values.to_date ? values.to_date.format('YYYY-MM-DD') : undefined,
    };
    fetchData(params);
    setIsFilterDrawerOpen(false);
  };

  const handleResetFilters = () => {
    filterForm.resetFields();
    fetchData();
    setIsFilterDrawerOpen(false);
  };

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh', paddingBottom: 80 }}>
      {/* Header Bar */}
      <div style={{ background: '#fff', padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Inventory Manager</Title>
          <Text style={{ fontSize: 11, color: '#8c8c8c' }}>Track and dispatch stock transfers</Text>
        </div>
        <Space size="small">
          <Button 
            type="text" 
            icon={<FilterOutlined style={{ fontSize: 18 }} />} 
            onClick={() => setIsFilterDrawerOpen(true)}
          />
          <Button 
            type="text" 
            icon={<ReloadOutlined style={{ fontSize: 16 }} />} 
            onClick={() => {
              filterForm.resetFields();
              fetchData();
            }} 
            loading={loading}
          />
        </Space>
      </div>

      {/* Main Content */}
      <div style={{ padding: '16px' }}>
        {/* Quick Search */}
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Search Reference, Pallet, Customer..."
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            onChange={(e) => {
              // Debounce search or trigger on change/enter
              const val = e.target.value;
              if (val === '' || val.length >= 2) {
                fetchData({ search: val });
              }
            }}
            onPressEnter={(e) => fetchData({ search: e.target.value })}
            style={{ height: 42, borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
          />
        </div>

        {/* Card List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <SyncOutlined spin style={{ fontSize: 24, color: '#1677ff', marginBottom: 12 }} />
            <div>Loading transfer records...</div>
          </div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#8c8c8c', background: '#fff', borderRadius: 12, border: '1px dashed #d9d9d9' }}>
            <InfoCircleOutlined style={{ fontSize: 32, marginBottom: 12, color: '#bfbfbf' }} />
            <div>No transfer records found. Try modifying your search or filters.</div>
          </div>
        ) : (
          data.map((item) => {
            const isVendorToVendor = item.from_location?.location_type?.type_name === 'Vendor';
            const refNo = isVendorToVendor ? item.dc_no : item.invoice_no;
            const refLabel = isVendorToVendor ? 'DC NO' : 'INVOICE NO';
            const isSelected = selectedItem?.id === item.id;
            
            return (
              <Card
                key={item.id}
                bodyStyle={{ padding: 0 }}
                onClick={() => handleSelectCard(item)}
                style={{
                  marginBottom: 16,
                  borderRadius: 12,
                  border: isSelected ? '2px solid #000' : '1px solid #e5e7eb',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  overflow: 'hidden',
                  cursor: (isVendor || item.status === 'DELIVERED') ? 'default' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* Card Top / Header */}
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', background: isSelected ? '#fafafa' : '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 10, color: '#8c8c8c', fontWeight: 600, display: 'block', textTransform: 'uppercase' }}>
                      {refLabel}
                    </span>
                    <Text strong style={{ fontSize: 15, color: '#111827' }}>
                      {refNo || '-'}
                    </Text>
                  </div>
                  <Tag 
                    color={item.status === 'IN-TRANSIT' ? '#fff7e6' : '#f6ffed'} 
                    style={{ 
                      color: item.status === 'IN-TRANSIT' ? '#d46b08' : '#389e0d', 
                      border: '1px solid ' + (item.status === 'IN-TRANSIT' ? '#ffd591' : '#b7eb8f'), 
                      borderRadius: '4px', 
                      fontWeight: '700',
                      fontSize: '11px',
                      padding: '2px 8px',
                      margin: 0
                    }}
                  >
                    {item.status}
                  </Tag>
                </div>

                {/* Card Details Body */}
                <div style={{ padding: '16px 20px' }}>
                  {/* From -> To Locations */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ flex: 1 }}>
                      <span className="mobile-label">FROM LOCATION</span>
                      <Text strong style={{ fontSize: 13, color: '#1f2937' }}>
                        {item.from_location?.location_name || '-'}
                      </Text>
                    </div>
                    <div style={{ padding: '0 12px', color: '#9ca3af' }}>
                      <ArrowRightOutlined />
                    </div>
                    <div style={{ flex: 1, textAlign: 'right' }}>
                      <span className="mobile-label">TO LOCATION</span>
                      <Text strong style={{ fontSize: 13, color: '#1f2937' }}>
                        {item.to_location?.location_name || '-'}
                      </Text>
                    </div>
                  </div>

                  {/* Pallet Info Box */}
                  <div className="gray-card-box" style={{ margin: '0 0 14px 0', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: 9, color: '#8c8c8c', fontWeight: 600 }}>PALLET CODE</span>
                      <Text strong style={{ fontSize: 13, color: '#111827', display: 'block' }}>
                        {item.pallet?.pallet_code || '-'}
                      </Text>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: 9, color: '#8c8c8c', fontWeight: 600 }}>QUANTITY</span>
                      <Text strong style={{ fontSize: 15, color: '#111827', display: 'block' }}>
                        {item.qty} {item.product?.uom || 'EA'}
                      </Text>
                    </div>
                  </div>

                  {/* Product details */}
                  <div style={{ marginBottom: 12 }}>
                    <span className="mobile-label">PRODUCT DESCRIPTION</span>
                    <Text style={{ fontSize: 13, color: '#4b5563' }}>
                      {item.product?.product_name || '-'}
                    </Text>
                  </div>

                  {/* Row showing Date, Plant, Mode */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f3f4f6', paddingTop: 12, fontSize: 12, color: '#6b7280' }}>
                    <span>Date: <span style={{ color: '#111827', fontWeight: 500 }}>{moment(item.invoice_date).format('DD-MM-YYYY')}</span></span>
                    <span>Plant: <span style={{ color: '#111827', fontWeight: 500 }}>{item.plant || '-'}</span></span>
                    <span>Mode: <span style={{ color: '#111827', fontWeight: 500 }}>{item.pallet_mode || '-'}</span></span>
                  </div>

                  {/* Remarks */}
                  {item.remarks && (
                    <div style={{ marginTop: 8, fontSize: 12, color: '#6b7280', background: '#f9fafb', padding: '6px 12px', borderRadius: 4 }}>
                      Remarks: <span style={{ color: '#374151' }}>{item.remarks}</span>
                    </div>
                  )}

                  {/* Inline Edit Form when card is expanded */}
                  {isSelected && (
                    <div 
                      style={{ marginTop: 16, borderTop: '2px dashed #000', paddingTop: 16 }}
                      onClick={(e) => e.stopPropagation()} // Stop click propagation to prevent collapse
                    >
                      <Form layout="vertical">
                        <Form.Item label={<span className="mobile-label" style={{ marginBottom: 4 }}>DISPATCH DESTINATION</span>} required style={{ marginBottom: 12 }}>
                          <Select
                            style={{ width: '100%', height: 40 }}
                            value={editingValues.to_location_id}
                            onChange={(val) => handleInputChange('to_location_id', val)}
                            placeholder="Select Destination Bin..."
                            dropdownStyle={{ zIndex: 10000 }}
                          >
                            {locations.map(l => (
                              <Select.Option key={l.id} value={l.id}>
                                {l.location_name}
                              </Select.Option>
                            ))}
                          </Select>
                        </Form.Item>

                        <Form.Item label={<span className="mobile-label" style={{ marginBottom: 4 }}>REMARKS / NOTE</span>} style={{ marginBottom: 16 }}>
                          <Input
                            placeholder="Enter dispatch details..."
                            value={editingValues.remarks}
                            onChange={(e) => handleInputChange('remarks', e.target.value)}
                            style={{ height: 40, borderRadius: 4 }}
                          />
                        </Form.Item>

                        <div style={{ display: 'flex', gap: 10 }}>
                          <Button 
                            style={{ flex: 1, height: 40, borderRadius: 4 }}
                            onClick={() => {
                              setSelectedItem(null);
                              setEditingValues({});
                            }}
                          >
                            Cancel
                          </Button>
                          <Button 
                            type="primary" 
                            style={{ flex: 2, height: 40, borderRadius: 4, background: '#000', borderColor: '#000' }}
                            onClick={handleUpdate}
                            loading={updating}
                            icon={<SyncOutlined spin={updating} />}
                            disabled={!editingValues.to_location_id}
                          >
                            Submit Dispatch
                          </Button>
                        </div>
                      </Form>
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Filter Drawer */}
      <Drawer
        title="Filter Records"
        placement="bottom"
        height="auto"
        onClose={() => setIsFilterDrawerOpen(false)}
        open={isFilterDrawerOpen}
        bodyStyle={{ padding: '24px 20px 40px' }}
        style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
      >
        <Form form={filterForm} layout="vertical">
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <Form.Item name="from_date" label={<span className="mobile-label">From Date</span>} style={{ flex: 1, marginBottom: 0 }}>
              <DatePicker style={{ width: '100%', height: 42 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
            </Form.Item>
            <Form.Item name="to_date" label={<span className="mobile-label">To Date</span>} style={{ flex: 1, marginBottom: 0 }}>
              <DatePicker style={{ width: '100%', height: 42 }} placeholder="dd-mm-yyyy" format="DD-MM-YYYY" />
            </Form.Item>
          </div>

          <Form.Item name="from_location_id" label={<span className="mobile-label">From Location</span>} style={{ marginBottom: 12 }}>
            <Select placeholder="All Locations" style={{ height: 42 }} allowClear>
              {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
            </Select>
          </Form.Item>

          <Form.Item name="to_location_id" label={<span className="mobile-label">To Location</span>} style={{ marginBottom: 12 }}>
            <Select placeholder="All Locations" style={{ height: 42 }} allowClear>
              {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
            </Select>
          </Form.Item>

          <Form.Item name="status" label={<span className="mobile-label">Status</span>} style={{ marginBottom: 24 }}>
            <Select placeholder="All Statuses" style={{ height: 42 }} allowClear>
              <Select.Option value="IN-TRANSIT">IN-TRANSIT</Select.Option>
              <Select.Option value="DELIVERED">DELIVERED</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'flex', gap: 12 }}>
            <Button style={{ flex: 1, height: 44 }} onClick={handleResetFilters}>
              Reset
            </Button>
            <Button type="primary" style={{ flex: 1, height: 44, background: '#000', borderColor: '#000' }} onClick={handleApplyFilters}>
              Apply Filters
            </Button>
          </div>
        </Form>
      </Drawer>
    </div>
  );
};

export default MobileInventoryManager;
