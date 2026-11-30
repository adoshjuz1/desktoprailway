import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { trainsApi, apiErrorMessage } from '../api';
import { useToast } from '../toast';
import { useI18n } from '../i18n/context';

const money = (n) => `${Math.round(n).toLocaleString('ru-RU')} ₸`;

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

const statusLabel = (s, t) => {
  if (s === 'paid') return { text: t('tickets.statusPaid'), className: 'text-success' };
  if (s === 'cancelled' || s === 'canceled') return { text: t('tickets.statusCancelled'), className: 'text-danger' };
  return { text: s || '—', className: 'text-muted' };
};

// Логин вошедшего пользователя (App.jsx сохраняет его в localStorage при входе)
const readUserEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user?.email || user?.username || null;
  } catch {
    return null;
  }
};

export default function Mytickets() {
  const toast = useToast();
  const { t, tc } = useI18n();
  const [email] = useState(readUserEmail);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(Boolean(email));
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);
  // Окно возврата: { booking, info, error }, info приходит с сервера
  const [refund, setRefund] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!email) return;
    trainsApi
      .get('/api/bookings', { params: { user_email: email } })
      .then((res) => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(() => setError(t('tickets.loadError')))
      .finally(() => setLoading(false));
  }, [email]);

  const openRefund = (b) => {
    setRefund({ booking: b, info: null, error: '' });
    trainsApi
      .get(`/api/bookings/${b.booking_id}/refund`, { params: { user_email: email } })
      .then(({ data }) => setRefund((r) => (r ? { ...r, info: data } : r)))
      .catch((err) =>
        setRefund((r) => (r ? { ...r, error: apiErrorMessage(err, t('tickets.refundInfoError')) } : r))
      );
  };

  const confirmRefund = async () => {
    const id = refund.booking.booking_id;
    setCancelling(true);
    try {
      const { data } = await trainsApi.post(`/api/bookings/${id}/cancel`, { user_email: email });
      setBookings((list) =>
        list.map((b) => (b.booking_id === id ? { ...b, status: 'cancelled', refund_amount: data.refund_amount } : b))
      );
      toast.success(t('tickets.refundSuccess', { id, amount: money(data.refund_amount), eta: data.eta }));
      setRefund(null);
    } catch (err) {
      setRefund((r) => (r ? { ...r, error: apiErrorMessage(err, t('tickets.refundError')) } : r));
    } finally {
      setCancelling(false);
    }
  };

  if (!email) {
    return (
      <div className="card border rounded-4 p-5 text-center" style={cardStyle}>
        <div style={{ fontSize: '3rem' }}>🔒</div>
        <h5 className="fw-bold mt-3 mb-2">{t('tickets.loginRequired')}</h5>
        <p className="text-muted small mb-0">{t('tickets.loginHint')}</p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-muted py-5 text-center">{t('tickets.loading')}</div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="card border rounded-4 p-5 text-center" style={cardStyle}>
        <div style={{ fontSize: '3rem' }}>🧳</div>
        <h5 className="fw-bold mt-3 mb-2">{t('tickets.emptyTitle')}</h5>
        <p className="text-muted small mb-4">
          {t('tickets.emptyText')}
        </p>
        <Link to="/" className="btn btn-teal px-4">
          {t('tickets.toSearch')}
        </Link>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      {bookings.map((b) => {
        const st = statusLabel(b.status, t);
        const isOpen = expanded === b.booking_id;
        const isCancelled = b.status === 'cancelled';
        return (
          <div key={b.booking_id} className="card border rounded-4 p-3 p-md-4" style={cardStyle}>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div>
                <div className="small text-muted mb-1">№ {b.booking_id}</div>
                <div className="fw-bold">
                  {tc(b.from_city)} → {tc(b.to_city)}
                </div>
                <div className="small text-muted">
                  {b.departure_time}
                  {b.departure_time ? ', ' : ''}
                  {b.travel_date}
                  {b.passengers_count ? `, ${t('tickets.passengers', { count: b.passengers_count })}` : ''}
                </div>
              </div>
              <div className="text-end">
                <div className={`fw-semibold ${st.className}`}>{st.text}</div>
                <div className="fw-bold">{money(b.total_price)}</div>
                {isCancelled && b.refund_amount != null && (
                  <div className="small text-muted">{t('tickets.refundAmount', { amount: money(b.refund_amount) })}</div>
                )}
              </div>
              <div className="d-flex gap-2">
                {b.status === 'paid' && (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => openRefund(b)}>
                    {t('tickets.refundBtn')}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setExpanded(isOpen ? null : b.booking_id)}
                >
                  {isOpen ? t('tickets.hide') : t('tickets.details')}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="mt-3 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
                <div className="small text-muted mb-2">
                  {t('tickets.trainInfo', { number: b.train_number, carriage: b.carriage_number })}
                </div>
                {(b.tickets || []).map((t) => (
                  <div
                    key={t.seat_number}
                    className="d-flex justify-content-between small mb-1"
                  >
                    <span>
                      {t('tickets.seat', { n: t.seat_number })}
                      {t.passenger ? ` · ${t.passenger}` : ''}
                    </span>
                    <span>{money(t.price)}</span>
                  </div>
                ))}
                {b.extras_price > 0 && (
                  <div className="d-flex justify-content-between small text-muted">
                    <span>{t('order.extras')}</span>
                    <span>{money(b.extras_price)}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Окно подтверждения возврата */}
      {refund && (
        <>
          <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">{t('tickets.refundTitle')}</h5>
                  <button type="button" className="btn-close" aria-label={t('tickets.close')} onClick={() => setRefund(null)}></button>
                </div>
                <div className="modal-body">
                  <div className="small text-muted mb-3">
                    {t('order.paid', { id: refund.booking.booking_id }).replace('оплачен', '').replace('has been paid', '').replace('төленді', '')} {tc(refund.booking.from_city)} → {tc(refund.booking.to_city)}, {refund.booking.travel_date}
                  </div>

                  {!refund.info && !refund.error && <div className="text-muted">{t('tickets.calculating')}</div>}

                  {refund.error && <div className="alert alert-danger mb-0">{refund.error}</div>}

                  {refund.info && !refund.info.allowed && (
                    <div className="alert alert-warning mb-0">{refund.info.reason}</div>
                  )}

                  {refund.info && refund.info.allowed && (
                    <>
                      <div className="fs-5 fw-bold">{t('tickets.willRefund', { amount: money(refund.info.refund_amount) })}</div>
                      <div className="text-muted small mb-3">
                        {t('tickets.refundDetails', { percent: refund.info.percent, eta: refund.info.eta })}
                      </div>
                      <div className="small">{t('tickets.seatsFree')}</div>
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setRefund(null)}>
                    {refund.info && refund.info.allowed ? t('tickets.keep') : t('tickets.close')}
                  </button>
                  {refund.info && refund.info.allowed && (
                    <button type="button" className="btn btn-danger" disabled={cancelling} onClick={confirmRefund}>
                      {cancelling ? t('tickets.refunding') : t('tickets.confirmRefund')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show"></div>
        </>
      )}
    </div>
  );
}