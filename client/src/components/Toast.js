import React, { useState, useEffect } from 'react';

// Global toast state manager
let addToastHandler = null;

export const showToast = (message, type = 'success') => {
  if (addToastHandler) {
    addToastHandler(message, type);
  }
};

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    addToastHandler = (message, type) => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 3000);
    };
  }, []);

  return (
    <div style={{
      position: 'fixed', bottom: 30, right: 30, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 9999
    }}>
      {toasts.map(t => (
        <div key={t.id} className="animate-slide-up glass" style={{
          padding: '12px 20px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10,
          background: t.type === 'success' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(248, 113, 113, 0.15)',
          border: `1px solid ${t.type === 'success' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(248, 113, 113, 0.4)'}`,
          color: '#fff', fontSize: 14, fontWeight: 500, boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}>
          <span style={{ fontSize: 18 }}>{t.type === 'success' ? '✓' : '⚠'}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
