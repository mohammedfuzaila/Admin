import React, { createContext, useState, useEffect } from 'react';
import API_BASE_URL from '../apiConfig';

export const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check session on load
    fetch(`${API_BASE_URL}/api/session/`, {
      method: 'GET',
      credentials: 'include',
    })
      .then(res => res.json())
      .then(data => {
        if (data.isAuthenticated && data.user.isAdmin) {
          setAdminUser(data.user);
        } else {
          setAdminUser(null);
        }
      })
      .catch(err => console.error('Admin Session check failed:', err))
      .finally(() => setLoading(false));
  }, []);

  const loginAdmin = (userData) => {
    if (userData.isAdmin) {
      setAdminUser(userData);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    fetch(`${API_BASE_URL}/api/logout/`, {
      method: 'POST',
      credentials: 'include',
    }).then(() => {
      setAdminUser(null);
    });
  };

  return (
    <AdminAuthContext.Provider value={{ adminUser, loading, loginAdmin, logoutAdmin }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
