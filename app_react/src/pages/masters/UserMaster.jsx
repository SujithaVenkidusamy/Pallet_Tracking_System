import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const UserMaster = () => {
  const [dropdowns, setDropdowns] = useState({ locations: [], roles: [], vendors: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setDropdowns({
            locations: response.data.locations || [],
            roles: response.data.roles || [],
            vendors: response.data.vendors || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'User Name', dataIndex: 'name', key: 'name' },
    { title: 'Email ID', dataIndex: 'email', key: 'email' },
    { 
      title: 'Role', 
      dataIndex: 'role', 
      key: 'role',
      render: (role) => role?.role_name || 'N/A'
    },
    { 
      title: 'Location', 
      dataIndex: 'location', 
      key: 'location',
      render: (loc) => loc?.location_name || 'N/A'
    },

  ];

  const formFields = (
    <>
      <Form.Item name="name" label="User Name" rules={[{ required: true, message: 'User name is required' }]}>
        <Input placeholder="Enter full name" />
      </Form.Item>
      <Form.Item name="email" label="Email ID" rules={[{ required: true, type: 'email', message: 'Valid email is required' }]}>
        <Input placeholder="Enter unique email" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: false }]}>
        <Input.Password placeholder="Leave empty to keep current password" />
      </Form.Item>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="role_id" label="Role" rules={[{ required: true, message: 'Role is required' }]} style={{ flex: 1 }}>
          <Select placeholder="Select Role">
            {(dropdowns.roles || []).filter(r => r.role_code !== 'VENDOR').map(role => (
              <Select.Option key={role.id} value={role.id}>{role.role_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="location_id" label="Location" rules={[{ required: true, message: 'Location is required' }]} style={{ flex: 1 }}>
          <Select placeholder="Select Location">
            {(dropdowns.locations || []).map(loc => (
              <Select.Option key={loc.id} value={loc.id}>{loc.location_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>

    </>
  );

  return (
    <MasterCRUD
      title="User"
      endpoint="users"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by name or email..."
    />
  );
};

export default UserMaster;
