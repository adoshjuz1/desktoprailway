import React from 'react';
import { useI18n } from '../i18n/context';

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

export default function LoyaltyPage() {
  const { t } = useI18n();
  return (
    <div>
      <h5 className="fw-bold mb-3">{t('loyalty.title')}</h5>

      <div className="card border rounded-4 p-3 mb-4" style={cardStyle}>
        <div className="d-flex gap-2 align-items-start">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
            style={{
              width: 32,
              height: 32,
              background: 'rgba(0, 180, 216, 0.15)',
              color: 'var(--accent-teal)',
            }}
          >
            <i className="bi bi-percent"></i>
          </span>
          <p className="small mb-0 text-muted">
            {t('loyalty.info')}
          </p>
        </div>
      </div>

      <h6 className="fw-semibold mb-3">{t('loyalty.title')}</h6>
      <div className="card border rounded-4 overflow-hidden" style={cardStyle}>
        <div className="table-responsive">
          <table className="table table-borderless mb-0 small">
            <thead>
              <tr className="text-muted">
                <th className="px-3 py-3">{t('loyalty.discount')}</th>
                <th className="py-3">{t('loyalty.code')}</th>
                <th className="py-3">{t('loyalty.status')}</th>
                <th className="py-3">{t('loyalty.validUntil')}</th>
                <th className="py-3">{t('loyalty.service')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  {t('loyalty.empty')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
