import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

export default function InsurancePage() {
  const { t } = useI18n();
  return (
    <div className="card border rounded-4 p-5 text-center" style={cardStyle}>
      <div style={{ fontSize: '3rem' }}>🛡️</div>
      <h5 className="fw-bold mt-3 mb-2">{t('profile.emptyOrders')}</h5>
      <p className="text-muted small mb-4">
        {t('profile.emptyOrdersText')}
      </p>
      <Link to="/" className="btn btn-teal px-4">
        {t('profile.toSearch')}
      </Link>
    </div>
  );
}
