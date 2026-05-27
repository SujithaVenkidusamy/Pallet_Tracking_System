import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, Typography, message } from 'antd';
import {
  ArrowRightOutlined,
  PlusOutlined,
  DeleteOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const StockTransfer = () => {
  const { user } = useAuth();
  const [locations, setLocations] = useState([]);

  // DC form states
  const [pallets, setPallets] = useState([]);
  const [dcHeader, setDcHeader] = useState({
    dc_no: '',
    dc_date: null,
    dc_type: undefined,
    to_location_id: undefined
  });
  const [entries, setEntries] = useState([
    { pallet_id: undefined, pallet_name: '', available_qty: 0, qty: '', to_location_id: undefined }
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLocations();
    fetchDropdowns();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.data || []);
    } catch (error) { }
  };

  const fetchDropdowns = async () => {
    try {
      const response = await api.get('/masters/dropdowns');
      if (response.data) {
        setPallets(response.data.pallets || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStockForPallet = async (palletId, index) => {
    const vId = user?.vendor_id || (user?.role?.role_code === 'VENDOR' ? user.id : null);
    if (!vId) {
      setEntries(prev => {
        const updated = [...prev];
        if (updated[index]) updated[index].available_qty = 0;
        return updated;
      });
      return;
    }
    try {
      const response = await api.get('/pallet-stocks', { params: { vendor_id: vId } });
      const stocks = response.data?.data || [];
      const totalStock = stocks
        .filter(item => item.pallet_id === palletId)
        .reduce((sum, item) => sum + (item.curr_stock || 0), 0);

      setEntries(prev => {
        const updated = [...prev];
        if (updated[index]) {
          updated[index].available_qty = totalStock;
        }
        return updated;
      });
    } catch (error) {
      console.error("Failed to fetch stock for pallet", error);
      setEntries(prev => {
        const updated = [...prev];
        if (updated[index]) updated[index].available_qty = 0;
        return updated;
      });
    }
  };

  // DC form methods
  const addEntry = () => {
    setEntries([...entries, { pallet_id: undefined, pallet_name: '', available_qty: 0, qty: '', to_location_id: undefined }]);
  };

  const removeEntry = (index) => {
    const updated = entries.filter((_, idx) => idx !== index);
    setEntries(updated.length > 0 ? updated : [{ pallet_id: undefined, pallet_name: '', available_qty: 0, qty: '', to_location_id: undefined }]);
  };

  const handleEntryFieldChange = (index, field, value) => {
    const updated = [...entries];
    updated[index][field] = value;

    if (field === 'pallet_id') {
      const pMaster = pallets.find(p => p.id === value);
      updated[index].pallet_name = pMaster ? pMaster.pallet_name : 'Generic Pallet';
      updated[index].available_qty = 'Loading...';

      // Query dynamically
      fetchStockForPallet(value, index);
    }
    setEntries(updated);
  };

  const handleDCHeaderChange = (field, value) => {
    setDcHeader(prev => ({ ...prev, [field]: value }));
  };

  const handleDCSubmit = async () => {
    if (!dcHeader.dc_no) {
      message.error("DC Number is required.");
      return;
    }
    if (!dcHeader.dc_date) {
      message.error("DC Date is required.");
      return;
    }
    if (!dcHeader.dc_type) {
      message.error("DC Type is required.");
      return;
    }
    if (!dcHeader.to_location_id) {
      message.error("To Location (header) is required.");
      return;
    }

    // Validate entries
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry.pallet_id) {
        message.error(`Pallet Code is required for Entry #${i + 1}`);
        return;
      }
      if (!entry.qty || entry.qty < 1) {
        message.error(`Transfer quantity must be at least 1 for Entry #${i + 1}`);
        return;
      }
      if (entry.available_qty !== 'Loading...' && entry.qty > entry.available_qty) {
        message.error(`Transfer quantity for Entry #${i + 1} exceeds available stock (${entry.available_qty})`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        dc_no: dcHeader.dc_no,
        dc_date: dcHeader.dc_date.format('YYYY-MM-DD'),
        dc_type: dcHeader.dc_type,
        to_location_id: dcHeader.to_location_id,
        entries: entries.map(e => ({
          pallet_id: e.pallet_id,
          qty: e.qty,
          to_location_id: e.to_location_id || dcHeader.to_location_id
        }))
      };

      await api.post('/inventory/transfer', payload);
      message.success('Vendor stock transfer initiated successfully!');

      // Reset DC Form
      setDcHeader({
        dc_no: '',
        dc_date: null,
        dc_type: undefined,
        to_location_id: undefined
      });
      setEntries([
        { pallet_id: undefined, pallet_name: '', available_qty: 0, qty: '', to_location_id: undefined }
      ]);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to submit transfer');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: '#fff', minHeight: '100vh', paddingBottom: 60 }}>
      <div className="mobile-content">
        <div style={{ marginBottom: 16 }}>
          <Title level={1} style={{ margin: '0 0 6px 0', fontSize: 30, fontWeight: 700 }}>Stock Transfer</Title>
          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Move inventory between warehouse locations.</Text>
        </div>

        {/* -------------------- DC TRANSFER SECTION -------------------- */}
        <div style={{ marginTop: 10 }}>
          <div style={{ marginBottom: 20 }}>
            <Title level={3} style={{ margin: '0 0 4px 0', fontSize: 22, fontWeight: 700 }}>Initiate DC Transfer</Title>
            <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Create and dispatch transfers under a DC Reference.</Text>
          </div>

          <div style={{ background: '#f9fafb', borderRadius: 8, border: '1px solid #e5e7eb', padding: '16px', marginBottom: 20 }}>


            {/* Header Fields Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <span className="mobile-label">DC NUMBER</span>
                <Input
                  placeholder="Enter DC Number..."
                  value={dcHeader.dc_no}
                  onChange={(e) => handleDCHeaderChange('dc_no', e.target.value)}
                  style={{ height: 44, borderRadius: 4, marginTop: 4 }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <span className="mobile-label">DC DATE</span>
                  <DatePicker
                    placeholder="Select Date"
                    value={dcHeader.dc_date}
                    onChange={(val) => handleDCHeaderChange('dc_date', val)}
                    style={{ width: '100%', height: 44, borderRadius: 4, marginTop: 4 }}
                    format="DD-MM-YYYY"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <span className="mobile-label">DC TYPE</span>
                  <Select
                    placeholder="Select Type"
                    value={dcHeader.dc_type}
                    onChange={(val) => handleDCHeaderChange('dc_type', val)}
                    style={{ width: '100%', height: 44, marginTop: 4 }}
                    allowClear
                  >
                    <Select.Option value="Challan">Challan</Select.Option>
                    <Select.Option value="Returnable Gate Pass">Returnable Gate Pass</Select.Option>
                    <Select.Option value="Non-Returnable Gate Pass">Non-Returnable Gate Pass</Select.Option>
                  </Select>
                </div>
              </div>

              <div>
                <span className="mobile-label">TO LOCATION</span>
                <Select
                  placeholder="Select Destination Bin..."
                  value={dcHeader.to_location_id}
                  onChange={(val) => handleDCHeaderChange('to_location_id', val)}
                  style={{ width: '100%', height: 44, marginTop: 4 }}
                  allowClear
                >
                  {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                </Select>
              </div>
            </div>

            {/* Entries Section */}
            <div style={{ marginTop: 24, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text strong style={{ fontSize: 14 }}>Pallet Entries</Text>
                <Button
                  type="dashed"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={addEntry}
                  style={{ display: 'flex', alignItems: 'center' }}
                >
                  Add Entry
                </Button>
              </div>

              {entries.map((entry, idx) => (
                <Card
                  key={idx}
                  bodyStyle={{ padding: 12 }}
                  style={{ marginBottom: 12, borderRadius: 6, border: '1px solid #d9d9d9', background: '#fff' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <Text strong style={{ fontSize: 12, color: '#595959' }}>Entry #{idx + 1}</Text>
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => removeEntry(idx)}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <span className="mobile-label">PALLET CODE</span>
                      <Select
                        placeholder="Select Pallet Code..."
                        value={entry.pallet_id}
                        onChange={(val) => handleEntryFieldChange(idx, 'pallet_id', val)}
                        style={{ width: '100%', height: 40, marginTop: 4 }}
                        dropdownStyle={{ zIndex: 10000 }}
                      >
                        {pallets.map(p => (
                          <Select.Option key={p.id} value={p.id}>
                            {p.pallet_code} ({p.pallet_name})
                          </Select.Option>
                        ))}
                      </Select>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                      <div style={{ flex: 1.5 }}>
                        <span className="mobile-label">PALLET NAME</span>
                        <Input
                          value={entry.pallet_name}
                          readOnly
                          style={{ height: 40, background: '#f5f5f5', color: '#595959', marginTop: 4 }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <span className="mobile-label">AVAILABLE QTY</span>
                        <Input
                          value={entry.available_qty}
                          readOnly
                          style={{ height: 40, background: '#f5f5f5', color: '#595959', marginTop: 4, fontWeight: 'bold', textAlign: 'center' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <span className="mobile-label">TRANSFER QTY</span>
                        <Input
                          type="number"
                          min={1}
                          value={entry.qty}
                          onChange={(e) => handleEntryFieldChange(idx, 'qty', parseInt(e.target.value) || 0)}
                          style={{
                            height: 40,
                            marginTop: 4,
                            borderColor: (entry.available_qty !== 'Loading...' && entry.qty > entry.available_qty) ? '#ff4d4f' : undefined
                          }}
                        />
                        {entry.available_qty !== 'Loading...' && entry.qty > entry.available_qty && (
                          <span style={{ color: '#ff4d4f', fontSize: '11px', marginTop: '4px', display: 'block', fontWeight: '500' }}>
                            ⚠️ Exceeds stock ({entry.available_qty})
                          </span>
                        )}
                      </div>
                      <div style={{ flex: 1.5 }}>
                        <span className="mobile-label">TO LOCATION (OVERRIDE)</span>
                        <Select
                          placeholder="Same as header"
                          value={entry.to_location_id}
                          onChange={(val) => handleEntryFieldChange(idx, 'to_location_id', val)}
                          style={{ width: '100%', height: 40, marginTop: 4 }}
                          dropdownStyle={{ zIndex: 10000 }}
                          allowClear
                        >
                          {locations.map(l => <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>)}
                        </Select>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Submit DC Transfer Button */}
            <Button
              type="primary"
              onClick={handleDCSubmit}
              block
              className="black-button"
              style={{ marginTop: 12, height: 48 }}
              loading={submitting}
            >
              Submit DC Transfer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockTransfer;
