import React, { useState, useEffect } from 'react';
import DesktopInventoryManager from './DesktopInventoryManager';
import MobileInventoryManager from './MobileInventoryManager';
import { useAuth } from '../context/AuthContext';

const InventoryManager = () => {
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const showMobile = isMobile || user?.role?.role_code === 'VENDOR';

  return showMobile ? <MobileInventoryManager /> : <DesktopInventoryManager />;
};

export default InventoryManager;
