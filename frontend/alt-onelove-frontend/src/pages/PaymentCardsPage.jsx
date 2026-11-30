import React from 'react';
import { useI18n } from '../i18n/context';

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

export default function PaymentCardsPage() {
  const { t } = useI18n();
  return (
    <div className="card border rounded-4 p-5 text-center" style={cardStyle}>
      <div style={{ fontSize: '3rem' }}>💳</div>
      <h5 className="fw-bold mt-3 mb-2">{t('cards.emptyTitle')}</h5>
      <p className="text-muted small mb-4">
        {t('cards.emptyText')}
      </p>
      <button type="button" className="btn btn-teal px-4" disabled>
        Добавить карту
      </button>
      <p className="small text-muted mt-3 mb-0">
        {t('cards.eduNote')}
      </p>
    </div>
  );
}
