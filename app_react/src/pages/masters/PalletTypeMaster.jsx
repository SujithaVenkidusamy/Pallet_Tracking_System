import React from 'react';
import { Form, Input } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';

const PalletTypeMaster = () => {
  const columns = [
    { title: 'Pallet Type Name', dataIndex: 'type_name', key: 'type_name' }
  ];

  const formFields = (
    <Form.Item name="type_name" label="Pallet Type Name" rules={[{ required: true, message: 'Please enter pallet type name' }]}>
      <Input placeholder="Enter pallet type name (e.g. Wooden, Steel)" />
    </Form.Item>
  );

  return (
    <MasterCRUD
      title="Pallet Type"
      endpoint="pallet-types"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by type name..."
    />
  );
};

export default PalletTypeMaster;
