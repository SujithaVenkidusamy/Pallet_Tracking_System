import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const VendorMaster = () => {
  const [dropdowns, setDropdowns] = useState({ warehouses: [], roles: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setDropdowns({
            warehouses: response.data.warehouses || [],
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
    { title: 'Vendor Name', dataIndex: 'name', key: 'name' },
    { title: 'Email ID', dataIndex: 'email', key: 'email' },
    { 
      title: 'Role', 
      dataIndex: 'role', 
      key: 'role',
      render: (role) => role?.role_name || 'N/A'
    },
    { 
      title: 'Location (Warehouse)', 
      dataIndex: 'warehouse', 
      key: 'warehouse',
      render: (wh) => wh?.warehouse_name || 'N/A'
    },
  ];

  const formFields = (
    <>
      <Form.Item name="name" label="Vendor Name" rules={[{ required: true }]}>
        <Input placeholder="Enter vendor name" />
      </Form.Item>
      <Form.Item name="email" label="Email ID" rules={[{ required: true, type: 'email' }]}>
        <Input placeholder="Enter unique email" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: false }]}>
        <Input.Password placeholder="Leave empty to keep current password" />
      </Form.Item>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="role_id" label="Role" rules={[{ required: true }]} style={{ flex: 1 }}>
          <Select placeholder="Select Role">
            {(dropdowns.roles || []).filter(r => r.role_code === 'VENDOR').map(role => (
              <Select.Option key={role.id} value={role.id}>{role.role_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="warehouse_id" label="Location (Warehouse)" rules={[{ required: true }]} style={{ flex: 1 }}>
          <Select placeholder="Select Warehouse Location">
            {(dropdowns.warehouses || []).map(wh => (
              <Select.Option key={wh.id} value={wh.id}>{wh.warehouse_name}</Select.Option>
            ))}
          </Select>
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
      searchPlaceholder="Search by vendor name or email..."
    />
  );
};

export default VendorMaster;
