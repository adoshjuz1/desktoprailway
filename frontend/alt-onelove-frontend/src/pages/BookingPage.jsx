import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Steps from '../components/Steps';
import { trainsApi, apiErrorMessage } from '../api';
import { loadSavedPassengers, rememberPassengers } from '../savedPassengers';
import { useI18n } from '../i18n/context';

const GUARANTEE_RATE = 0.08;    // как на сервере: «Гарантия возврата денег»
const FAST_REFUND_RATE = 0.05;  // как на сервере: «Быстрый возврат средств»
const DOC_TYPES = [
  { value: 'Удостоверение личности', key: 'doc.id' },
  { value: 'Паспорт', key: 'doc.passport' },
  { value: 'Свидетельство о рождении', key: 'doc.birth' },
];

// Достаём вошедшего пользователя, сохранённого при входе (App.jsx кладёт его в localStorage)
const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const money = (n, locale = 'ru-RU') => `${Math.round(n).toLocaleString(locale)} ₸`;

const cardStyle = { backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', borderColor: 'var(--border-color)' };

// Поле формы вынесено за пределы страницы, иначе при вводе оно пересоздаётся и теряет фокус
function Field({ label, error, children, className = '' }) {
  return (
    <div className={`mb-3 ${className}`}>
      <label className="form-label small text-muted mb-1">{label}</label>
      {children}
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  );
}

export default function BookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, tc, tcar, locale } = useI18n();
  const order = location.state;

  const savedUser = readSavedUser();
  const userLogin = savedUser?.username || null;

  const [email, setEmail] = useState(userLogin && userLogin.includes('@') ? userLogin : '');
  const [phone, setPhone] = useState('');
  const [passengers, setPassengers] = useState(
    (order?.seats || []).map(s => ({
      seatNumber: s.number,
      firstName: '',
      lastName: '',
      documentType: DOC_TYPES[0].value,
      documentNumber: '',
      citizenship: 'Казахстан',
      iin: ''
    }))
  );
  const [refundGuarantee, setRefundGuarantee] = useState(false);
  const [fastRefund, setFastRefund] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [savedList] = useState(loadSavedPassengers);
  const [remember, setRemember] = useState(false);

  // Если страницу открыли напрямую, без выбора мест
  if (!order || !order.seats || order.seats.length === 0) {
    return (
      <div className="container my-5 text-center">
        <div className="alert alert-warning d-inline-block">{t('booking.noOrder')}</div>
        <div><Link to="/" className="btn btn-teal mt-3">{t('booking.toHome')}</Link></div>
      </div>
    );
  }

  const ticketsTotal = order.seats.reduce((sum, s) => sum + s.price, 0);
  const guaranteePrice = refundGuarantee ? Math.round(ticketsTotal * GUARANTEE_RATE) : 0;
  const fastRefundPrice = fastRefund ? Math.round(ticketsTotal * FAST_REFUND_RATE) : 0;
  const total = ticketsTotal + guaranteePrice + fastRefundPrice;

  const updatePassenger = (index, field, value) => {
    setPassengers(prev => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  };

  // Подставляет данные выбранного сохранённого пассажира в форму места №index
  const applySaved = (index, savedId) => {
    const saved = savedList.find((x) => String(x.id) === savedId);
    if (!saved) return;
    const [firstName = '', ...rest] = saved.fullName.trim().split(/\s+/);
    setPassengers(prev => prev.map((p, i) => (i === index ? {
      ...p,
      firstName,
      lastName: rest.join(' '),
      documentType: saved.documentType || p.documentType,
      documentNumber: saved.documentNumber || '',
      citizenship: saved.citizenship || 'Казахстан',
      iin: saved.iin || '',
    } : p)));
  };

  const validate = () => {
    const e = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = t('booking.errEmail');
    if (phone.length !== 10) e.phone = t('booking.errPhone');
    passengers.forEach((p, i) => {
      if (!p.firstName.trim()) e[`p${i}_firstName`] = t('booking.errFirstName');
      if (!p.lastName.trim()) e[`p${i}_lastName`] = t('booking.errLastName');
      if (!p.documentNumber.trim()) e[`p${i}_documentNumber`] = t('booking.errDocNumber');
      if (p.iin.length !== 12) e[`p${i}_iin`] = t('booking.errIin');
    });
    return e;
  };

  // Переход на страницу оплаты — заказ создаётся уже там
  const handleSubmit = async () => {
    setApiError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setSubmitting(true);
    try {
      // Удерживаем места на время оплаты: пока идёт оплата, их никто не займёт
      const { data } = await trainsApi.post('/api/bookings/hold', {
        train_id: order.trainId,
        travel_date: order.date,
        carriage_number: order.carriageNumber,
        contact_email: email.trim(),
        contact_phone: `+7${phone}`,
        passengers: passengers.map((p) => ({
          seat_number: p.seatNumber,
          first_name: p.firstName.trim(),
          last_name: p.lastName.trim(),
          document_type: p.documentType,
          document_number: p.documentNumber.trim(),
          citizenship: p.citizenship.trim() || 'Казахстан',
          iin: p.iin,
        })),
        refund_guarantee: refundGuarantee,
        fast_refund: fastRefund,
        user_email: userLogin,
      });

      if (remember) rememberPassengers(passengers);

      navigate('/payment', {
        state: {
          order,
          passengers,
          email: email.trim(),
          phone,
          refundGuarantee,
          fastRefund,
          ticketsTotal,
          guaranteePrice,
          fastRefundPrice,
          total,
          userLogin,
          bookingId: data.booking_id,
          secondsLeft: data.seconds_left,
        },
      });
    } catch (err) {
      setApiError(apiErrorMessage(err, t('booking.errHold')));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (key) => `form-control ${errors[key] ? 'is-invalid' : ''}`;

  // ---------- Страница бронирования ----------
  return (
    <div className="container my-4">
      <Steps current={2} onStepClick={(i) => navigate(i - 2)} />

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Контактная информация */}
          <div className="card p-4 border rounded-4 mb-4" style={cardStyle}>
            <h4 className="fw-bold mb-3">{t('booking.contactTitle')}</h4>
            <div className="row">
              <Field label={t('booking.emailLabel')} error={errors.email} className="col-md-6">
                <input type="email" className={inputClass('email')} placeholder="name@mail.com"
                       value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label={t('booking.phoneLabel')} error={errors.phone} className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text">+7</span>
                  <input type="text" className={inputClass('phone')} placeholder="000 000 00 00"
                         inputMode="numeric" maxLength={10} value={phone}
                         onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
                </div>
              </Field>
            </div>
          </div>

          {/* Данные пассажиров: по одной форме на каждое место */}
          {passengers.map((p, i) => (
            <div key={p.seatNumber} className="card p-4 border rounded-4 mb-4" style={cardStyle}>
              <h5 className="fw-bold mb-3">
                {t('booking.passengerTitle', { n: i + 1 })} <span className="text-muted fw-normal small">· {t('booking.seat', { n: p.seatNumber })}</span>
              </h5>
              {savedList.length > 0 && (
                <select className="form-select form-select-sm mb-3" value="" onChange={(e) => applySaved(i, e.target.value)}>
                  <option value="">{t('booking.chooseSaved')}</option>
                  {savedList.map((x) => (
                    <option key={x.id} value={x.id}>{x.fullName}</option>
                  ))}
                </select>
              )}
              <div className="row">
                <Field label={t('booking.firstName')} error={errors[`p${i}_firstName`]} className="col-md-6">
                  <input type="text" className={inputClass(`p${i}_firstName`)} value={p.firstName}
                         onChange={(e) => updatePassenger(i, 'firstName', e.target.value)} />
                </Field>
                <Field label={t('booking.lastName')} error={errors[`p${i}_lastName`]} className="col-md-6">
                  <input type="text" className={inputClass(`p${i}_lastName`)} value={p.lastName}
                         onChange={(e) => updatePassenger(i, 'lastName', e.target.value)} />
                </Field>
                <Field label={t('booking.docType')} className="col-md-6">
                  <select className="form-select" value={p.documentType}
                          onChange={(e) => updatePassenger(i, 'documentType', e.target.value)}>
                    {DOC_TYPES.map(d => <option key={d.value} value={d.value}>{t(d.key)}</option>)}
                  </select>
                </Field>
                <Field label={t('booking.docNumber')} error={errors[`p${i}_documentNumber`]} className="col-md-6">
                  <input type="text" className={inputClass(`p${i}_documentNumber`)} value={p.documentNumber}
                         onChange={(e) => updatePassenger(i, 'documentNumber', e.target.value)} />
                </Field>
                <Field label={t('booking.citizenship')} className="col-md-6">
                  <input type="text" className="form-control" value={p.citizenship}
                         onChange={(e) => updatePassenger(i, 'citizenship', e.target.value)} />
                </Field>
                <Field label={t('booking.iin')} error={errors[`p${i}_iin`]} className="col-md-6">
                  <input type="text" className={inputClass(`p${i}_iin`)} inputMode="numeric" maxLength={12}
                         value={p.iin}
                         onChange={(e) => updatePassenger(i, 'iin', e.target.value.replace(/\D/g, ''))} />
                </Field>
              </div>
            </div>
          ))}

          {/* Дополнительные услуги */}
          <h5 className="fw-bold mb-3">{t('booking.extrasTitle')}</h5>

          <div className="card p-4 border rounded-4 mb-3" style={cardStyle}>
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <div style={{ maxWidth: '520px' }}>
                <h5 className="fw-bold">{t('booking.fastRefundTitle')}</h5>
                <p className="text-muted small mb-0">
                  {t('booking.fastRefundText')}
                  Без этой услуги срок возврата может составлять до 10 дней.
                </p>
              </div>
              <div className="text-end">
                <div className="fw-bold">{money(Math.round(ticketsTotal * FAST_REFUND_RATE))}</div>
                <div className="small text-muted mb-2">для всех пассажиров</div>
                <button type="button" className={`btn btn-sm ${fastRefund ? 'btn-teal' : 'btn-outline-secondary'}`}
                        onClick={() => setFastRefund(v => !v)}>
                  {fastRefund ? <>{t('booking.added')} <i className="bi bi-x-lg ms-1"></i></> : <>{t('booking.add')} <i className="bi bi-plus-lg ms-1"></i></>}
                </button>
              </div>
            </div>
          </div>

          <div className="card p-4 border rounded-4 mb-4" style={cardStyle}>
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <div style={{ maxWidth: '520px' }}>
                <h5 className="fw-bold">{t('booking.guaranteeTitle')}</h5>
                <p className="text-muted small mb-0">
                  Вернём 100% стоимости билета при оформлении возврата, причина значения не имеет.
                </p>
              </div>
              <div className="text-end">
                <div className="fw-bold">{money(Math.round(ticketsTotal * GUARANTEE_RATE))}</div>
                <div className="small text-muted mb-2">для всех пассажиров</div>
                <button type="button" className={`btn btn-sm ${refundGuarantee ? 'btn-teal' : 'btn-outline-secondary'}`}
                        onClick={() => setRefundGuarantee(v => !v)}>
                  {refundGuarantee ? <>{t('booking.added')} <i className="bi bi-x-lg ms-1"></i></> : <>{t('booking.add')} <i className="bi bi-plus-lg ms-1"></i></>}
                </button>
              </div>
            </div>
          </div>

          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="rememberPassengers"
                   checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <label className="form-check-label small" htmlFor="rememberPassengers">
              Сохранить данные пассажиров для следующих покупок (только в этом браузере)
            </label>
          </div>

          {Object.keys(errors).length > 0 && (
            <div className="alert alert-danger">{t('booking.errFields')}</div>
          )}
          {apiError && <div className="alert alert-danger">{apiError}</div>}

          <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
              <i className="bi bi-arrow-left me-1"></i>{t('booking.back')}
            </button>
            <button type="button" className="btn btn-teal px-4 py-2" disabled={submitting} onClick={handleSubmit}>
              {submitting ? t('booking.holding') : t('booking.toPayment')}
            </button>
          </div>
        </div>

        {/* Правая панель: маршрут, пассажиры, итог */}
        <div className="col-lg-4">
          <div className="card border rounded-4 p-4 position-sticky" style={{ ...cardStyle, top: '20px' }}>
            <h6 className="fw-bold mb-3">{t('booking.route')}</h6>
            <div className="fw-semibold">{tc(order.fromCity)} → {tc(order.toCity)}</div>
            <div className="small text-muted mb-1">
              {order.departureDate}, {order.departureTime} → {order.arrivalDate}, {order.arrivalTime}
            </div>
            <div className="small text-muted mb-3">
              {t('booking.trainInfo', { number: order.trainNumber, carriage: order.carriageNumber, type: tcar(order.carriageType) })}
            </div>

            <hr style={{ borderColor: 'var(--border-color)' }} />
            <h6 className="fw-bold mb-2">{t('booking.passengers')}</h6>
            {order.seats.map((s, i) => (
              <div key={s.number} className="d-flex justify-content-between small mb-1">
                <span>{t('booking.passengerSeat', { n: i + 1, seat: s.number })}</span>
                <span>{money(s.price)}</span>
              </div>
            ))}

            {(refundGuarantee || fastRefund) && (
              <>
                <hr style={{ borderColor: 'var(--border-color)' }} />
                <h6 className="fw-bold mb-2">{t('booking.extras')}</h6>
                {refundGuarantee && (
                  <div className="d-flex justify-content-between small mb-1">
                    <span>{t('booking.guaranteeTitle')}</span><span>{money(guaranteePrice)}</span>
                  </div>
                )}
                {fastRefund && (
                  <div className="d-flex justify-content-between small mb-1">
                    <span>{t('booking.fastRefundTitle')}</span><span>{money(fastRefundPrice)}</span>
                  </div>
                )}
              </>
            )}

            <hr style={{ borderColor: 'var(--border-color)' }} />
            <div className="d-flex justify-content-between fs-5 fw-bold">
              <span>{t('booking.total')}</span><span>{money(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}