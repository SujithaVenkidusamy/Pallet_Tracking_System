import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Input, Space, Card, Form, Switch, message, Typography, Tag, Popconfirm, Spin, Descriptions, Modal } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import api from '../api/axios';

const { Title } = Typography;

const MasterCRUD = ({
  title,
  endpoint,
  columns,
  formFields,
  searchPlaceholder = "Search...",
  idField = "id",
  hideSearch = false,
  beforeEdit = null,
  renderView = null
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [viewData, setViewData] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isViewMode = location.pathname.includes('/view/');
  const isAddMode = location.pathname.endsWith('/add');
  const isEditMode = !!params.id && !isViewMode;
  const isFormMode = isAddMode || isEditMode;

  const fetchData = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get(`/${endpoint}`, {
        params: {
          page,
          search
        }
      });
      const result = response.data;
      setData(result.data || []);
      setPagination({
        current: result.current_page,
        pageSize: result.per_page,
        total: result.total
      });
    } catch (error) {
      message.error(`Failed to fetch ${title} data`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, title]);

  useEffect(() => {
    if (!isFormMode) {
      fetchData();
    }
  }, [fetchData, isFormMode]);

  useEffect(() => {
    if (isEditMode || isViewMode) {
      const loadRecord = async () => {
        setFormLoading(true);
        try {
          const response = await api.get(`/${endpoint}/${params.id}`);
          const record = response.data;
          setViewData(record);
          
          if (isEditMode) {
            const transformedRecord = beforeEdit ? beforeEdit(record) : record;
            form.setFieldsValue(transformedRecord);
          }
        } catch (error) {
          message.error(`Failed to load ${title} details`);
          navigate(`/masters/${endpoint}`);
        } finally {
          setFormLoading(false);
        }
      };
      loadRecord();
    } else if (isAddMode) {
      form.resetFields();
      form.setFieldsValue({ status: 1 });
    }
  }, [isEditMode, isViewMode, isAddMode, params.id, endpoint, beforeEdit, form, navigate, title]);

  const handleSearch = (value) => {
    setSearchText(value);
    fetchData(1, value);
  };

  const handleTableChange = (newPagination) => {
    fetchData(newPagination.current, searchText);
  };

  const onFinish = async (values) => {
    try {
      if (isEditMode) {
        await api.put(`/${endpoint}/${params.id}`, values);
        message.success(`${title} updated successfully`);
      } else {
        await api.post(`/${endpoint}`, values);
        message.success(`${title} created successfully`);
      }
      navigate(`/masters/${endpoint}`);
    } catch (error) {
      message.error(error.response?.data?.message || `Operation failed`);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/${endpoint}/${id}`);
      message.success(`${title} deleted successfully`);
      fetchData(pagination.current, searchText);
    } catch (error) {
      message.error(`Failed to delete ${title}`);
    }
  };

  const extendedColumns = [
    ...columns,
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="middle">
          <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/masters/${endpoint}/view/${record[idField]}`)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => navigate(`/masters/${endpoint}/edit/${record[idField]}`)} />
          <Popconfirm title="Are you sure to delete?" onConfirm={() => handleDelete(record[idField])}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (isFormMode) {
    return (
      <Card bordered={false} className="master-card">
        <Spin spinning={formLoading}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 16 }}>
            <Button onClick={() => navigate(`/masters/${endpoint}`)}>Back</Button>
            <Title level={4} style={{ margin: 0 }}>
              {isEditMode ? `Edit ${title}` : `Add New ${title}`}
            </Title>
          </div>
          <Form form={form} layout="vertical" onFinish={onFinish} style={{ maxWidth: 600 }}>
            {formFields}
            <Form.Item
              name="status"
              label="Status"
              valuePropName="checked"
              getValueProps={(value) => ({ checked: value === 1 })}
              normalize={(value) => (value ? 1 : 0)}
              initialValue={1}
            >
              <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" htmlType="submit">
                  {isEditMode ? 'Update' : 'Save'}
                </Button>
                <Button onClick={() => navigate(`/masters/${endpoint}`)}>
                  Cancel
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    );
  }

  if (isViewMode) {
    return (
      <Card bordered={false} className="master-card">
        <Spin spinning={formLoading}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 16 }}>
            <Button onClick={() => navigate(`/masters/${endpoint}`)}>Back</Button>
            <Title level={4} style={{ margin: 0 }}>
              {title} Details
            </Title>
          </div>
          {viewData ? (
            renderView ? renderView(viewData) : (
              <Descriptions column={1} bordered size="small" style={{ maxWidth: 600 }}>
                {columns.map(col => (
                  <Descriptions.Item key={col.key || col.dataIndex} label={col.title}>
                    {col.render ? col.render(viewData[col.dataIndex], viewData) : (viewData[col.dataIndex] ?? 'N/A')}
                  </Descriptions.Item>
                ))}
                <Descriptions.Item label="Status">
                  <Tag color={viewData.status === 1 ? 'green' : 'red'}>
                    {viewData.status === 1 ? 'ACTIVE' : 'INACTIVE'}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>
            )
          ) : (
            <div style={{ padding: 24, textAlign: 'center' }}>No data loaded</div>
          )}
        </Spin>
      </Card>
    );
  }

  return (
    <Card bordered={false} className="master-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>{title} Master</Title>
        <Space>
          {!hideSearch && (
            <Input
              placeholder={searchPlaceholder}
              prefix={<SearchOutlined />}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 250 }}
              allowClear
            />
          )}
          <Button icon={<ReloadOutlined />} onClick={() => fetchData(pagination.current, searchText)} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(`/masters/${endpoint}/add`)}>
            Add New
          </Button>
        </Space>
      </div>

      <Table
        columns={extendedColumns}
        dataSource={data}
        rowKey={idField}
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        size="middle"
        scroll={{ x: 'max-content' }}
      />
    </Card>
  );
};

export default MasterCRUD;
