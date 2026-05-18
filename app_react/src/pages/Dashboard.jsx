import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Skeleton } from 'antd';
import { BarcodeOutlined, HistoryOutlined, CheckCircleOutlined, UserOutlined } from '@ant-design/icons';
import api from '../api/axios';
import moment from 'moment';

const { Title } = Typography;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Pallets', value: stats?.total_pallets, icon: <BarcodeOutlined style={{ color: '#1890ff' }} />, color: '#1890ff' },
    { title: 'In-Transit', value: stats?.in_transit, icon: <HistoryOutlined style={{ color: '#faad14' }} />, color: '#faad14' },
    { title: 'Delivered', value: stats?.delivered, icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />, color: '#52c41a' },
    { title: 'Total Users', value: stats?.total_users, icon: <UserOutlined style={{ color: '#722ed1' }} />, color: '#722ed1' },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>Dashboard Overview</Title>
      
      <Row gutter={[16, 16]}>
        {statCards.map((card, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card className="enterprise-card">
              <Skeleton loading={loading} active>
                <Statistic 
                  title={card.title} 
                  value={card.value} 
                  prefix={card.icon}
                  valueStyle={{ color: card.color }}
                />
              </Skeleton>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="Movement Trends" className="enterprise-card" style={{ height: 400 }}>
            <div style={{ textAlign: 'center', paddingTop: 100, color: '#999' }}>
              Chart Integration (Future: Recharts/AntV)
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Recent Notifications" className="enterprise-card" style={{ height: 400 }}>
              <div style={{ padding: 8, height: '100%', overflowY: 'auto' }}>
                 {(stats?.recent_movements || []).map((movement) => (
                    <div key={movement.id} style={{ marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 8 }}>
                       <Typography.Text strong>
                         Pallet moved to {movement.to_status}
                       </Typography.Text><br/>
                       <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                         {movement.location ? movement.location.location_name : 'Unknown location'} • By {movement.user ? movement.user.name : (movement.vendor ? movement.vendor.name : 'System')}
                       </Typography.Text><br/>
                       <Typography.Text type="secondary" style={{ fontSize: 11, fontStyle: 'italic' }}>
                         {moment(movement.created_at).fromNow()}
                       </Typography.Text>
                    </div>
                 ))}
                 {(!stats?.recent_movements || stats.recent_movements.length === 0) && (
                    <div style={{ color: '#999', textAlign: 'center', marginTop: 20 }}>No recent movements</div>
                 )}
              </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
