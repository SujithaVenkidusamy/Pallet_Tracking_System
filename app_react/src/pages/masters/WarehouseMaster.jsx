import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const WarehouseMaster = () => {
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setLocations(response.data.locations || []);
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'Warehouse Name', dataIndex: 'warehouse_name', key: 'warehouse_name' },
    { 
      title: 'Location', 
      dataIndex: 'location', 
      key: 'location',
      render: (loc) => loc?.location_name || 'N/A'
    },
  ];

  const formFields = (
    <>
      <Form.Item name="warehouse_name" label="Warehouse Name" rules={[{ required: true }]}>
        <Input placeholder="Enter warehouse name" />
      </Form.Item>
      <Form.Item name="location_id" label="Location" rules={[{ required: true }]}>
        <Select placeholder="Select Plant Location">
          {(locations || []).map(loc => (
            <Select.Option key={loc.id} value={loc.id}>
              {loc.location_name} ({loc.location_code})
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </>
  );

  return (
    <MasterCRUD
      title="Warehouse"
      endpoint="warehouses"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search warehouse..."
    />
  );
};

export default WarehouseMaster;
