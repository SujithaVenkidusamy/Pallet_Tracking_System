import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Tag, Descriptions, Row, Col, Card } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined, HomeOutlined, BuildOutlined, InfoCircleOutlined } from '@ant-design/icons';
import MasterCRUD from '../../components/MasterCRUD';
import api from '../../api/axios';

const UserMaster = () => {
  const [dropdowns, setDropdowns] = useState({ locations: [], roles: [], vendors: [] });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const response = await api.get('/masters/dropdowns');
        if (response.data) {
          setDropdowns({
            locations: response.data.locations || [],
            roles: response.data.roles || [],
            vendors: response.data.vendors || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch dropdowns:', error);
      }
    };
    fetchDropdowns();
  }, []);

  const columns = [
    { title: 'User Name', dataIndex: 'name', key: 'name' },
    { title: 'Email ID', dataIndex: 'email', key: 'email' },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => role?.role_name || 'N/A'
    },

    {
      title: 'Location',
      key: 'location',
      render: (_, record) => {
        const isVendor = record.role?.role_code === 'VENDOR';
        if (isVendor) {
          const locs = record.vendor?.locations || [];
          if (locs.length === 0) return 'N/A';
          return (
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {locs.map(loc => (
                <Tag key={loc.id} color="blue" style={{ margin: '2px 0' }}>
                  {loc.location_name}
                </Tag>
              ))}
            </div>
          );
        }
        return record.location?.location_name || 'N/A';
      }
    }
  ];

  const formFields = (
    <>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="name" label="User Name" rules={[{ required: true, message: 'User name is required' }]} style={{ flex: 1 }}>
          <Input placeholder="Enter full name" />
        </Form.Item>
        <Form.Item name="email" label="Email ID" rules={[{ required: true, type: 'email', message: 'Valid email is required' }]} style={{ flex: 1 }}>
          <Input placeholder="Enter unique email" />
        </Form.Item>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <Form.Item name="password" label="Password" rules={[{ required: false }]} style={{ flex: 1 }}>
          <Input.Password placeholder="Leave empty to keep current password" />
        </Form.Item>
        <Form.Item name="role_id" label="Role" rules={[{ required: true, message: 'Role is required' }]} style={{ flex: 1 }}>
          <Select placeholder="Select Role">
            {(dropdowns.roles || []).map(role => (
              <Select.Option key={role.id} value={role.id}>{role.role_name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
      </div>

      <Form.Item noStyle dependencies={['role_id']}>
        {({ getFieldValue }) => {
          const roleId = getFieldValue('role_id');
          const selectedRole = (dropdowns.roles || []).find(r => r.id === roleId);
          const isVendor = selectedRole?.role_code === 'VENDOR';

          if (isVendor) {
            return (
              <>
                <div style={{ display: 'flex', gap: 16 }}>
                  <Form.Item name="vendor_id" label="Vendor (Code & Name)" rules={[{ required: true, message: 'Vendor is required' }]} style={{ flex: 1 }}>
                    <Select placeholder="Select Vendor">
                      {(dropdowns.vendors || []).map(v => (
                        <Select.Option key={v.id} value={v.id}>
                          {v.vendor_code} - {v.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item name="contact_person" label="Contact Person" style={{ flex: 1 }}>
                    <Input placeholder="Enter contact person" />
                  </Form.Item>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <Form.Item name="mobile_no" label="Mobile Number" style={{ flex: 1 }}>
                    <Input placeholder="Enter mobile number" />
                  </Form.Item>
                  <Form.Item name="location_ids" label="Mapped Locations" rules={[{ required: true, message: 'Select at least one location' }]} style={{ flex: 1 }}>
                    <Select mode="multiple" placeholder="Select Locations" optionFilterProp="children" allowClear>
                      {(dropdowns.locations || []).map(loc => (
                        <Select.Option key={loc.id} value={loc.id}>{loc.location_name}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>
                <Form.Item name="address" label="Address">
                  <Input.TextArea rows={2} placeholder="Enter address details..." />
                </Form.Item>
              </>
            );
          } else {
            return (
              <Form.Item name="location_id" label="Location" rules={[{ required: true, message: 'Location is required' }]}>
                <Select placeholder="Select Location">
                  {(dropdowns.locations || []).map(loc => (
                    <Select.Option key={loc.id} value={loc.id}>{loc.location_name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            );
          }
        }}
      </Form.Item>
    </>
  );

  const beforeEdit = (record) => {
    return {
      ...record,
      contact_person: record.vendor?.contact_person || '',
      mobile_no: record.vendor?.mobile_no || '',
      address: record.vendor?.address || '',
      location_ids: record.vendor?.locations ? record.vendor.locations.map(loc => loc.id) : []
    };
  };

  const renderView = (record) => {
    const isVendor = record.role?.role_code === 'VENDOR';

    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '16px 0' }}>
        {/* Header Profile Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          padding: 24,
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
          borderRadius: '12px 12px 0 0',
          color: '#fff',
          boxShadow: '0 4px 12px rgba(24, 144, 255, 0.15)'
        }}>
          <div style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: '#ffffff33',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            color: '#fff',
            border: '2px solid #fff',
            flexShrink: 0
          }}>
            <UserOutlined />
          </div>
          <div>
            <h2 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: 24, fontWeight: 600 }}>{record.name}</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Tag color="gold" style={{ border: 'none', fontWeight: 600 }}>
                {record.role?.role_name || 'USER'}
              </Tag>
              <Tag color={record.status === 1 ? 'green' : 'red'} style={{ border: 'none', fontWeight: 600 }}>
                {record.status === 1 ? 'ACTIVE' : 'INACTIVE'}
              </Tag>
              <span style={{ fontSize: 14, opacity: 0.9, display: 'flex', alignItems: 'center', gap: 4 }}>
                <MailOutlined /> {record.email}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Info Cards Grid */}
        <div style={{
          background: '#fff',
          border: '1px solid #f0f0f0',
          borderRadius: '0 0 12px 12px',
          padding: 24,
          boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
        }}>
          <Row gutter={[24, 24]}>
            {/* Account Details Block */}
            <Col xs={24} sm={12}>
              <Card title={<><InfoCircleOutlined /> Account Information</>} bordered={false} size="small" styles={{ body: { padding: '12px 0' } }}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>EMAIL ID</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{record.email}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>ROLE</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{record.role?.role_name || 'N/A'}</div>
                </div>
              </Card>
            </Col>

            {/* Scope / Location Block */}
            <Col xs={24} sm={12}>
              {!isVendor ? (
                <Card title={<><HomeOutlined /> Office Location</>} bordered={false} size="small" styles={{ body: { padding: '12px 0' } }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>PRIMARY LOCATION</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{record.location?.location_name || 'N/A'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>LOCATION CODE</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{record.location?.location_code || 'N/A'}</div>
                  </div>
                </Card>
              ) : (
                <Card title={<><HomeOutlined /> Mapped Vendor Locations</>} bordered={false} size="small" styles={{ body: { padding: '12px 0' } }}>
                  <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>LOCATIONS</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {record.vendor?.locations && record.vendor.locations.length > 0 ? (
                      record.vendor.locations.map(loc => (
                        <Tag key={loc.id} color="blue">{loc.location_name}</Tag>
                      ))
                    ) : (
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#bfbfbf' }}>No locations mapped</span>
                    )}
                  </div>
                </Card>
              )}
            </Col>

            {/* Vendor Company Information (if applicable) */}
            {isVendor && (
              <Col span={24}>
                <div style={{ height: 1, background: '#f0f0f0', margin: '8px 0' }} />
                <Card title={<><BuildOutlined /> Vendor Company & Contact Details</>} bordered={false} size="small" style={{ marginTop: 8 }} styles={{ body: { padding: '12px 0' } }}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>VENDOR COMPANY</div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: '#1890ff' }}>
                          {record.vendor ? `${record.vendor.vendor_code} - ${record.vendor.name}` : 'N/A'}
                        </div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>CONTACT PERSON</div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{record.vendor?.contact_person || 'N/A'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>MOBILE NUMBER</div>
                        <div style={{ fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <PhoneOutlined style={{ color: '#52c41a' }} /> {record.vendor?.mobile_no || 'N/A'}
                        </div>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>COMPANY ADDRESS</div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>
                          <EnvironmentOutlined style={{ color: '#ff4d4f', marginRight: 4 }} />
                          {record.vendor?.address || 'N/A'}
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            )}
          </Row>
        </div>
      </div>
    );
  };

  return (
    <MasterCRUD
      title="User"
      endpoint="users"
      columns={columns}
      formFields={formFields}
      beforeEdit={beforeEdit}
      renderView={renderView}
      searchPlaceholder="Search by name or email..."
    />
  );
};

export default UserMaster;
