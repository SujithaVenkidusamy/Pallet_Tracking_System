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
    { title: 'Contact Person', dataIndex: 'contact_person', key: 'contact_person' },
    { title: 'Mobile No', dataIndex: 'mobile_no', key: 'mobile_no' },
    { title: 'Email ID', dataIndex: 'email', key: 'email' },
    { 
      title: 'Mapped Locations', 
      dataIndex: 'locations', 
      key: 'locations',
      render: (locations) => (locations && locations.length > 0) 
        ? locations.map(loc => loc.location_name).join(', ') 
        : 'None'
    },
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
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="email" label="Email ID" rules={[{ required: true, type: 'email', message: 'Valid email is required' }]} style={{ flex: 1 }}>
          <Input placeholder="Enter unique email" />
        </Form.Item>
        <Form.Item name="password" label="Password" style={{ flex: 1 }}>
          <Input.Password placeholder="Leave empty to keep current password" />
        </Form.Item>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="contact_person" label="Contact Person" style={{ flex: 1 }}>
          <Input placeholder="Enter contact person name" />
        </Form.Item>
        <Form.Item name="mobile_no" label="Mobile Number" style={{ flex: 1 }}>
          <Input placeholder="Enter mobile number" />
        </Form.Item>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="role_id" label="Role" rules={[{ required: true, message: 'Role is required' }]} style={{ flex: 1 }}>
          <Select placeholder="Select Role">
            {(dropdowns.roles || []).filter(r => r.role_code === 'VENDOR').map(role => (
              <Select.Option key={role.id} value={role.id}>{role.role_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="location_ids" label="Mapped Locations" rules={[{ required: true, message: 'Select at least one location' }]} style={{ flex: 1 }}>
          <Select mode="multiple" placeholder="Select Locations" optionFilterProp="children" allowClear>
            {(dropdowns.locations || []).map(loc => (
              <Select.Option key={loc.id} value={loc.id}>{loc.location_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>
      <Form.Item name="address" label="Address">
        <Input.TextArea rows={2} placeholder="Enter address details..." />
      </Form.Item>
    </>
  );

  const beforeEdit = (record) => {
    return {
      ...record,
      location_ids: record.locations ? record.locations.map(loc => loc.id) : []
    };
  };

  return (
    <MasterCRUD
      title="Vendor"
      endpoint="vendors"
      columns={columns}
      formFields={formFields}
      beforeEdit={beforeEdit}
      searchPlaceholder="Search by code, name or email..."
    />
  );
};

export default VendorMaster;
