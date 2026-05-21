import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const LocationMaster = () => {
  const [dropdowns, setDropdowns] = useState({ location_types: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data && response.data.data) {
          setDropdowns({
            location_types: response.data.data.location_types || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'Location Code', dataIndex: 'location_code', key: 'location_code' },
    { title: 'Location Name', dataIndex: 'location_name', key: 'location_name' },
    { 
      title: 'Location Type', 
      dataIndex: 'location_type', 
      key: 'location_type',
      render: (type) => type?.type_name || 'N/A'
    },
    { title: 'City', dataIndex: 'address_city', key: 'address_city' },
    { title: 'District', dataIndex: 'address_district', key: 'address_district' },
    { title: 'Region', dataIndex: 'address_region', key: 'address_region' },
  ];

  const formFields = (
    <>
      <Form.Item name="location_code" label="Location Code" rules={[{ required: true }]}>
        <Input placeholder="Enter unique location code" />
      </Form.Item>
      <Form.Item name="location_name" label="Location Name" rules={[{ required: true }]}>
        <Input placeholder="Enter location name" />
      </Form.Item>
      <Form.Item name="location_type_id" label="Location Type" rules={[{ required: true }]}>
        <Select placeholder="Select Location Type">
          {dropdowns.location_types.map(type => (
            <Select.Option key={type.id} value={type.id}>{type.type_name}</Select.Option>
          ))}
        </Select>
      </Form.Item>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="address_city" label="City" style={{ flex: 1 }}>
          <Input placeholder="Enter city" />
        </Form.Item>
        <Form.Item name="address_district" label="District" style={{ flex: 1 }}>
          <Input placeholder="Enter district" />
        </Form.Item>
        <Form.Item name="address_region" label="Region" style={{ flex: 1 }}>
          <Input placeholder="Enter region" />
        </Form.Item>
      </div>
    </>
  );

  return (
    <MasterCRUD
      title="Location"
      endpoint="locations"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by code or name..."
    />
  );
};

export default LocationMaster;
