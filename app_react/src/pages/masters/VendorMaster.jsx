import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const VendorMaster = () => {
  const [dropdowns, setDropdowns] = useState({ locations: [], roles: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setDropdowns({
            locations: response.data.locations || [],
            roles: response.data.roles || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'vendor_code', key: 'vendor_code' },
    { title: 'Vendor Name', dataIndex: 'name', key: 'name' },
  ];

  const formFields = (
    <>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="vendor_code" label="Vendor Code" rules={[{ required: true, message: 'Vendor code is required' }]} style={{ flex: 1 }}>
          <Input placeholder="Enter vendor code" />
        </Form.Item>
        <Form.Item name="name" label="Vendor Name" rules={[{ required: true, message: 'Vendor name is required' }]} style={{ flex: 1 }}>
          <Input placeholder="Enter vendor name" />
        </Form.Item>
      </div>
    </>
  );

  return (
    <MasterCRUD
      title="Vendor"
      endpoint="vendors"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by code or name..."
    />
  );
};

export default VendorMaster;
