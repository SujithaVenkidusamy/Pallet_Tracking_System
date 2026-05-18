import React from 'react';
import { Form, Input } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';

const LocationMaster = () => {
  const columns = [
    { title: 'Location Code', dataIndex: 'location_code', key: 'location_code' },
    { title: 'Location Name', dataIndex: 'location_name', key: 'location_name' },
  ];

  const formFields = (
    <>
      <Form.Item name="location_code" label="Location Code" rules={[{ required: true }]}>
        <Input placeholder="Enter unique location code" />
      </Form.Item>
      <Form.Item name="location_name" label="Location Name" rules={[{ required: true }]}>
        <Input placeholder="Enter location name" />
      </Form.Item>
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
