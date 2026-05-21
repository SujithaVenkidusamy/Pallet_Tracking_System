import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const PalletMaster = () => {
  const [dropdowns, setDropdowns] = useState({ locations: [], pallet_types: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data && response.data.data) {
          setDropdowns({
            locations: response.data.data.locations || [],
            pallet_types: response.data.data.pallet_types || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'Pallet Code', dataIndex: 'pallet_code', key: 'pallet_code' },
    { title: 'Pallet Name', dataIndex: 'pallet_name', key: 'pallet_name' },
    { 
      title: 'Current Location', 
      dataIndex: 'location', 
      key: 'location',
      render: (loc) => loc?.location_name || 'N/A'
    },
    { 
      title: 'Pallet Type', 
      dataIndex: 'pallet_type', 
      key: 'pallet_type',
      render: (type) => type?.type_name || 'N/A'
    },
  ];

  const formFields = (
    <>
      <Form.Item name="pallet_code" label="Pallet Code" rules={[{ required: true }]}>
        <Input placeholder="Enter unique pallet code" />
      </Form.Item>
      <Form.Item name="pallet_name" label="Pallet Name" rules={[{ required: true }]}>
        <Input placeholder="Enter pallet name" />
      </Form.Item>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="location_id" label="Current Location" rules={[{ required: true }]} style={{ flex: 1 }}>
          <Select placeholder="Select Location">
            {dropdowns.locations.map(loc => (
              <Select.Option key={loc.id} value={loc.id}>{loc.location_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="pallet_type_id" label="Pallet Type" rules={[{ required: true }]} style={{ flex: 1 }}>
          <Select placeholder="Select Pallet Type">
            {dropdowns.pallet_types.map(type => (
              <Select.Option key={type.id} value={type.id}>{type.type_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>
    </>
  );

  return (
    <MasterCRUD
      title="Pallet"
      endpoint="pallets"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by pallet code or name..."
    />
  );
};

export default PalletMaster;
