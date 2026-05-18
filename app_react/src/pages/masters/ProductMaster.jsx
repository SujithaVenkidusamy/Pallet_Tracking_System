import React, { useState, useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const ProductMaster = () => {
  const [pallets, setPallets] = useState([]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setPallets(response.data.pallets || []);
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'Product Code', dataIndex: 'product_code', key: 'product_code' },
    { title: 'Product Name', dataIndex: 'product_name', key: 'product_name' },
    { title: 'Pallet Name', dataIndex: 'pallet_name', key: 'pallet_name' },
    { title: 'Pallet Code', dataIndex: 'pallet_code', key: 'pallet_code' },
  ];

  const formFields = (
    <>
      <Form.Item name="product_code" label="Product Code" rules={[{ required: true }]}>
        <Input placeholder="Enter unique product code" />
      </Form.Item>
      <Form.Item name="product_name" label="Product Name" rules={[{ required: true }]}>
        <Input placeholder="Enter product name" />
      </Form.Item>
      <Form.Item name="pallet_id" label="Pallet Name" rules={[{ required: true }]}>
        <Select placeholder="Select Pallet (Maps code automatically)">
          {(pallets || []).map(p => (
            <Select.Option key={p.id} value={p.id}>
              {p.pallet_name} ({p.pallet_code})
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </>
  );

  return (
    <MasterCRUD
      title="Product"
      endpoint="products"
      columns={columns}
      formFields={formFields}
      searchPlaceholder="Search product by name or code..."
    />
  );
};

export default ProductMaster;
