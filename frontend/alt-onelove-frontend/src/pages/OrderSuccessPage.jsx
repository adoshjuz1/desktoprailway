import { useLocation, useNavigate, Link } from 'react-router-dom';
import Steps from '../components/Steps';
import { useI18n } from '../i18n/context';

const money = (n) => `${Math.round(n).toLocaleString('ru-RU')} ₸`;

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

export default function OrderSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, tc, tcar } = useI18n();
  const data = location.state;

  if (!data || !data.booking) {
    return (
      <div className="container my-5 text-center">
        <div className="alert alert-warning d-inline-block">
          {t('order.notFound')}
        </div>
        <div>
          <Link to="/" className="btn btn-teal mt-3">
            {t('booking.toHome')}
          </Link>
        </div>
      </div>
    );
  }

  const { booking, order, email, total } = data;

  return (
    <div className="container my-4 my-md-5" style={{ maxWidth: '760px' }}>
      <Steps current={4} />

      <div className="card p-4 p-md-5 border rounded-4 shadow-sm" style={cardStyle}>
        <div className="text-center mb-4">
          <i
            className="bi bi-check-circle-fill"
            style={{ fontSize: '3rem', color: 'var(--accent-teal)' }}
          ></i>
          <h2 className="fw-bold mt-2">{t('order.paid', { id: booking.booking_id })}</h2>
          <p className="text-muted mb-0">
            {t('order.sentTo', { email })}
          </p>
        </div>

        <div className="rounded-3 p-3 mb-4" style={{ background: 'var(--bg-light)' }}>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">{t('order.route')}</span>
            <span className="fw-semibold">
              {tc(order.fromCity)} → {tc(order.toCity)}
            </span>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">{t('order.train')}</span>
            <span>
              {order.trainNumber} · {order.carriageNumber}
              {order.carriageType ? ` (${tcar(order.carriageType)})` : ''}
            </span>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">{t('order.date')}</span>
            <span>
              {order.departureDate}, {order.departureTime}
            </span>
          </div>
          {booking.tickets && booking.tickets.length > 0 && (
            <>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              {booking.tickets.map((ticket) => (
                <div
                  key={ticket.seat_number}
                  className="d-flex justify-content-between small mb-1"
                >
                  <span>
                    {t('order.seat', { n: ticket.seat_number })}
                    {ticket.passenger ? ` · ${ticket.passenger}` : ''}
                  </span>
                  <span>{money(ticket.price)}</span>
                </div>
              ))}
            </>
          )}
          {booking.extras_price > 0 && (
            <div className="d-flex justify-content-between small mb-1 text-muted">
              <span>{t('order.extras')}</span>
              <span>{money(booking.extras_price)}</span>
            </div>
          )}
          <hr style={{ borderColor: 'var(--border-color)' }} />
          <div className="d-flex justify-content-between fs-5 fw-bold">
            <span>{t('order.total')}</span>
            <span>{money(booking.total_price ?? total)}</span>
          </div>
        </div>

        <div className="alert alert-info small mb-4">
          {t('order.eduNote')}
        </div>

        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <Link to="/" className="btn btn-teal px-4">
            {t('booking.toHome')}
          </Link>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate('/my-tickets')}
          >
            {t('order.myTickets')}
          </button>
        </div>
      </div>
    </div>
  );
}