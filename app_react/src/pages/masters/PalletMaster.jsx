import React, { useState, useEffect } from 'react';
import { Form, Input, Select, InputNumber } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const PalletMaster = () => {
  const [dropdowns, setDropdowns] = useState({ locations: [], pallet_types: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setDropdowns({
            locations: response.data.locations || [],
            pallet_types: response.data.pallet_types || []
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
      title: 'Location',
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
    { title: 'No. of Bins', dataIndex: 'no_of_bins', key: 'no_of_bins' },
    { title: 'No. of Inserts', dataIndex: 'no_of_inserts', key: 'no_of_inserts' },
    { title: 'No. of Pad', dataIndex: 'no_of_pad', key: 'no_of_pad' },
    { title: 'No. of Top', dataIndex: 'no_of_top', key: 'no_of_top' },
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
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="no_of_bins" label="No. of Bins" rules={[{ required: true, type: 'number', min: 0, message: 'No. of bins is required' }]} style={{ flex: 1 }}>
          <InputNumber placeholder="Enter No. of Bins" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="no_of_inserts" label="No. of Inserts" rules={[{ required: true, type: 'number', min: 0, message: 'No. of inserts is required' }]} style={{ flex: 1 }}>
          <InputNumber placeholder="Enter No. of Inserts" style={{ width: '100%' }} />
        </Form.Item>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="no_of_pad" label="No. of Pad" rules={[{ required: true, type: 'number', min: 0, message: 'No. of pad is required' }]} style={{ flex: 1 }}>
          <InputNumber placeholder="Enter No. of Pad" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="no_of_top" label="No. of Top" rules={[{ required: true, type: 'number', min: 0, message: 'No. of top is required' }]} style={{ flex: 1 }}>
          <InputNumber placeholder="Enter No. of Top" style={{ width: '100%' }} />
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
