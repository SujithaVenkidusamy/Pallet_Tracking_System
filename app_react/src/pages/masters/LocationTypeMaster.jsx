import React from 'react';
import { Form, Input } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';

const LocationTypeMaster = () => {
  const columns = [
    { title: 'Location Type Name', dataIndex: 'type_name', key: 'type_name' }
  ];

  const formFields = (
    <Form.Item name="type_name" label="Location Type Name" rules={[{ required: true, message: 'Please enter location type name' }]}>
      <Input placeholder="Enter location type name (e.g. Plant, Customer, Warehouse)" />
    </Form.Item>
  );

  return (
    <MasterCRUD
      title="Location Type"
      endpoint="location-types"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by type name..."
    />
  );
};

export default LocationTypeMaster;
