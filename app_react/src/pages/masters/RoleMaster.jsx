import React from 'react';
import { Form, Input } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';

const RoleMaster = () => {
  const columns = [
    { title: 'Role Name', dataIndex: 'role_name', key: 'role_name' },
    { title: 'Role Code', dataIndex: 'role_code', key: 'role_code' },
  ];

  const formFields = (
    <>
      <Form.Item name="role_name" label="Role Name" rules={[{ required: true }]}>
        <Input placeholder="e.g. Administrator" />
      </Form.Item>
      <Form.Item name="role_code" label="Role Code" rules={[{ required: true }]}>
        <Input placeholder="e.g. ADMIN" />
      </Form.Item>
    </>
  );

  return (
    <MasterCRUD
      title="Role"
      endpoint="roles"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search roles..."
    />
  );
};

export default RoleMaster;
