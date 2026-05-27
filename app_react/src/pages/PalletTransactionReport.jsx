import React, { useState, useEffect } from 'react';
import { Card, Table, Form, Input, Select, DatePicker, Button, Tag, Typography, Row, Col, message } from 'antd';
import { SearchOutlined, ReloadOutlined, HistoryOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Text } = Typography;

const PalletTransactionReport = () => {
  const [txnData, setTxnData] = useState([]);
  const [txnLoading, setTxnLoading] = useState(false);
  const [txnPagination, setTxnPagination] = useState({ current: 1, pageSize: 15, total: 0 });
  const [dropdowns, setDropdowns] = useState({ locations: [], vendors: [], pallet_types: [] });
  const [txnForm] = Form.useForm();
  const [scrollX, setScrollX] = useState(undefined);

  useEffect(() => {
    fetchDropdowns();
    fetchTransactionReport(1);

    const handleResize = () => {
      if (window.innerWidth < 1600) {
        setScrollX(1800);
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

  const fetchTransactionReport = async (page = 1) => {
    setTxnLoading(true);
    try {
      const filters = txnForm.getFieldsValue();
      const response = await api.get('/reports/pallet-transactions', {
        params: {
          ...filters,
          from_date: filters.date_range?.[0]?.format('YYYY-MM-DD'),
          to_date: filters.date_range?.[1]?.format('YYYY-MM-DD'),
          date_range: undefined,
          page
        }
      });
      const resData = response.data;
      setTxnData(resData.data || []);
      setTxnPagination({
        current: resData.current_page,
        pageSize: resData.per_page,
        total: resData.total
      });
    } catch (error) {
      message.error('Failed to load transaction report');
    } finally {
      setTxnLoading(false);
    }
  };

  const handleTxnTableChange = (pagination) => {
    fetchTransactionReport(pagination.current);
  };

  const txnColumns = [
    { title: 'TRANSACTION ID', dataIndex: 'transaction_no', key: 'transaction_no', width: 160 },
    {
      title: 'INVOICE / DC REF',
      key: 'invoice_dc_ref',
      width: 155,
      render: (_, record) => {
        if (record.invoice?.invoice_no) {
          return <span>INV: <Text strong style={{ color: '#52c41a' }}>{record.invoice.invoice_no}</Text></span>;
        }
        if (record.dc_no) {
          return <span>DC: <Text strong style={{ color: '#096dd9' }}>{record.dc_no}</Text></span>;
        }
        return '-';
      }
    },
    { title: 'PALLET CODE', dataIndex: 'pallet_code', key: 'pallet_code', width: 120 },
    {
      title: 'PALLET TYPE',
      dataIndex: ['pallet', 'pallet_type', 'type_name'],
      key: 'pallet_type',
      width: 120,
      render: (text) => text || '-'
    },
    {
      title: 'SOURCE LOCATION',
      dataIndex: ['source_location', 'location_name'],
      key: 'source_location',
      width: 160
    },
    {
      title: 'DEST LOCATION',
      dataIndex: ['destination_location', 'location_name'],
      key: 'destination_location',
      width: 160
    },
    {
      title: 'VENDOR',
      dataIndex: ['vendor', 'name'],
      key: 'vendor',
      width: 160,
      render: (text, record) => record.vendor ? `${record.vendor.name} (${record.vendor.vendor_code || ''})` : '-'
    },
    { title: 'DISPATCH QTY', dataIndex: 'dispatch_qty', key: 'dispatch_qty', width: 120, align: 'right' },
    { title: 'RECEIVED QTY', dataIndex: 'acknowledged_qty', key: 'acknowledged_qty', width: 120, align: 'right', render: (val) => val ?? '-' },
    { title: 'DEFECTIVE QTY', dataIndex: 'defective_qty', key: 'defective_qty', width: 120, align: 'right', render: (val) => val ?? 0 },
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
    {
      title: 'DISPATCH DATE',
      dataIndex: 'dispatch_at',
      key: 'dispatch_at',
      width: 150,
      render: (date) => date ? moment(date).format('DD-MM-YYYY HH:mm') : '-'
    },
    {
      title: 'RECEIVED DATE',
      dataIndex: 'acknowledged_at',
      key: 'acknowledged_at',
      width: 150,
      render: (date) => date ? moment(date).format('DD-MM-YYYY HH:mm') : '-'
    },
    { title: 'DISPATCH REMARKS', dataIndex: 'dispatch_remarks', key: 'dispatch_remarks', width: 180 },
    { title: 'ACK REMARKS', dataIndex: 'acknowledgement_remarks', key: 'acknowledgement_remarks', width: 180 },
  ];

  return (
    <div style={{ background: '#fcfcfc', padding: '15px 25px' }}>
      <style>{`
        .filter-grid-txn {
          display: grid;
          gap: 12px;
          width: 100%;
          margin-bottom: 15px;
          align-items: end;
        }
        @media (min-width: 1200px) {
          .filter-grid-txn {
            grid-template-columns: repeat(7, 1fr);
          }
        }
        @media (max-width: 1199px) {
          .filter-grid-txn {
            grid-template-columns: repeat(4, 1fr);
          }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text strong style={{ fontSize: 18 }}>Transaction Ledger</Text>
        </div>
      </div>
      <Card bordered={false} className="enterprise-card" bodyStyle={{ padding: '20px' }}>
        <Form form={txnForm} layout="vertical" onFinish={() => fetchTransactionReport(1)}>
          <div className="filter-grid-txn">
            <div>
              <Form.Item name="transaction_no" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Transaction ID</span>} style={{ marginBottom: 0 }}>
                <Input placeholder="TXN-..." style={{ height: 35 }} />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="invoice_no" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Invoice / DC Ref</span>} style={{ marginBottom: 0 }}>
                <Input placeholder="INV- / DC-..." style={{ height: 35 }} />
              </Form.Item>
            </div>
            <div>
              <Form.Item name="location_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Location (Src/Dest)</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All" allowClear style={{ height: 35 }}>
                  {dropdowns.locations.map(l => (
                    <Select.Option key={l.id} value={l.id}>{l.location_name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="vendor_id" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Vendor</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All" allowClear style={{ height: 35 }}>
                  {dropdowns.vendors.map(v => (
                    <Select.Option key={v.id} value={v.id}>{v.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="status" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Status</span>} style={{ marginBottom: 0 }}>
                <Select placeholder="All Status" allowClear style={{ height: 35 }}>
                  <Select.Option value="IN-TRANSIT">IN-TRANSIT</Select.Option>
                  <Select.Option value="DELIVERED">DELIVERED</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div>
              <Form.Item name="date_range" label={<span style={{ fontSize: 11, color: '#8c8c8c' }}>Date Range</span>} style={{ marginBottom: 0 }}>
                <DatePicker.RangePicker style={{ width: '100%', height: 35 }} format="DD-MM-YYYY" />
              </Form.Item>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button icon={<ReloadOutlined />} onClick={() => { txnForm.resetFields(); fetchTransactionReport(1); }} style={{ height: 35, flex: 1 }}>
                Reset
              </Button>
              <Button type="primary" icon={<SearchOutlined />} htmlType="submit" style={{ background: '#000', border: 'none', height: 35, flex: 1 }}>
                Search
              </Button>
            </div>
          </div>
        </Form>
        <Table
          columns={txnColumns}
          dataSource={txnData}
          rowKey="id"
          loading={txnLoading}
          pagination={txnPagination}
          onChange={handleTxnTableChange}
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

export default PalletTransactionReport;
