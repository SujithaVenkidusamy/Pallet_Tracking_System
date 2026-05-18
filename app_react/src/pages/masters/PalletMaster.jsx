import React from 'react';
import { Form, Input } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';

const PalletMaster = () => {
  const columns = [
    { title: 'Pallet Code', dataIndex: 'pallet_code', key: 'pallet_code', sorter: true },
    { title: 'Pallet Name', dataIndex: 'pallet_name', key: 'pallet_name', sorter: true },
  ];

  const formFields = (
    <>
      <Form.Item name="pallet_code" label="Pallet Code" rules={[{ required: true }]}>
        <Input placeholder="Enter unique pallet code" />
      </Form.Item>
      <Form.Item name="pallet_name" label="Pallet Name" rules={[{ required: true }]}>
        <Input placeholder="Enter pallet name" />
      </Form.Item>
    </>
  );

  return (
    <MasterCRUD
      title="Pallet"
      endpoint="pallets"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search by code or name..."
    />
  );
};

export default PalletMaster;
