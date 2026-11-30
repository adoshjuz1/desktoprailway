import { useState, useEffect } from 'react';
import { useI18n } from '../i18n/context';

const cardStyle = {
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-color)',
  borderColor: 'var(--border-color)',
};

const STORAGE_KEY = 'profile_settings';

export default function Profilesettings() {
  const { t, lang, setLang } = useI18n();
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  const [form, setForm] = useState({
    gender: '',
    fullName: user?.full_name || '',
    birthDate: '',
    email: user?.email || user?.username || '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    language: lang,
    subscribe: false,
    orgName: '',
    orgBin: '',
    orgInn: '',
    legalAddress: '',
    legalStreet: '',
    legalHouse: '',
    legalOffice: '',
    legalIndex: '',
    orgPhone: '',
    factAddress: '',
    factStreet: '',
    factHouse: '',
    factOffice: '',
    factIndex: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setForm((prev) => ({ ...prev, ...data }));
      }
    } catch {
      /* ignore */
    }
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = (e) => {
    e.preventDefault();
    const toSave = { ...form };
    delete toSave.currentPassword;
    delete toSave.newPassword;
    delete toSave.confirmPassword;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    if (form.language) {
      setLang(form.language); // язык сайта меняется сразу, без перезагрузки
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const initial = (user?.full_name || user?.username || 'A').charAt(0).toUpperCase();

  return (
    <form onSubmit={handleSave}>
      <h5 className="fw-bold mb-3">{t('settings.title')}</h5>

      {/* Avatar */}
      <div className="card border rounded-4 p-3 mb-3" style={cardStyle}>
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
            style={{
              width: 48,
              height: 48,
              background: 'var(--accent-teal)',
              fontSize: '1.25rem',
            }}
          >
            {initial}
          </div>
          <div>
            <div className="fw-semibold small">Avatar</div>
            <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" disabled>{t('settings.uploadPhoto')}</button>
          </div>
        </div>
      </div>

      {/* Personal */}
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-bold mb-3">{t('settings.personal')}</h6>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small text-muted">Пол</label>
            <select
              className="form-select"
              value={form.gender}
              onChange={(e) => set('gender', e.target.value)}
            >
              <option value="">—</option>
              <option value="m">{t('settings.male')}</option>
              <option value="f">{t('settings.female')}</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted">ФИО</label>
            <input
              className="form-control"
              value={form.fullName}
              onChange={(e) => set('fullName', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted">{t('settings.birthDate')}</label>
            <input
              type="date"
              className="form-control"
              value={form.birthDate}
              onChange={(e) => set('birthDate', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Contacts */}
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-bold mb-3">{t('settings.contacts')}</h6>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small text-muted">Email</label>
            <input className="form-control" value={form.email} disabled />
          </div>
          <div className="col-md-6">
            <label className="form-label small text-muted">{t('settings.phone')}</label>
            <div className="input-group">
              <span className="input-group-text">+7</span>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="700 000 00 00"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Password */}
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-bold mb-3">{t('settings.changePassword')}</h6>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small text-muted">{t('settings.currentPassword')}</label>
            <input
              type="password"
              className="form-control"
              value={form.currentPassword}
              onChange={(e) => set('currentPassword', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted">{t('settings.newPassword')}</label>
            <input
              type="password"
              className="form-control"
              value={form.newPassword}
              onChange={(e) => set('newPassword', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted">{t('settings.confirmPassword')}</label>
            <input
              type="password"
              className="form-control"
              value={form.confirmPassword}
              onChange={(e) => set('confirmPassword', e.target.value)}
            />
          </div>
        </div>
        <p className="small text-muted mt-2 mb-0">
          {t('settings.passwordNote')}
        </p>
      </div>

      {/* Language */}
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-bold mb-3">{t('settings.language')}</h6>
        <select
          className="form-select"
          style={{ maxWidth: 240 }}
          value={form.language}
          onChange={(e) => set('language', e.target.value)}
        >
          <option value="ru">{t('settings.russian')}</option>
          <option value="kz">{t('settings.kazakh')}</option>
          <option value="en">{t('settings.english')}</option>
        </select>
      </div>

      {/* Subscribe */}
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-bold mb-3">{t('settings.subscription')}</h6>
        <div className="form-check form-switch">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="subscribeSwitch"
            checked={form.subscribe}
            onChange={(e) => set('subscribe', e.target.checked)}
          />
          <label className="form-check-label small" htmlFor="subscribeSwitch">
            {t('settings.subscribeText')}
          </label>
        </div>
        <p className="small text-muted mt-2 mb-0">
          {t('settings.unsubscribeNote')}
        </p>
      </div>

      {/* Legal entity */}
      <h6 className="fw-bold mb-3">{t('settings.legal')}</h6>
      <div className="card border rounded-4 p-3 p-md-4 mb-3" style={cardStyle}>
        <h6 className="fw-semibold mb-3">{t('settings.organization')}</h6>
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small text-muted">{t('settings.orgName')}</label>
            <input
              className="form-control"
              value={form.orgName}
              onChange={(e) => set('orgName', e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted">Код БИН/ИИН</label>
            <input
              className="form-control"
              value={form.orgBin}
              onChange={(e) => set('orgBin', e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small text-muted">ИНН</label>
            <input
              className="form-control"
              value={form.orgInn}
              onChange={(e) => set('orgInn', e.target.value)}
            />
          </div>
        </div>

        <h6 className="fw-semibold mb-2">{t('settings.legalAddress')}</h6>
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder={t('settings.legalAddress')}
              value={form.legalAddress}
              onChange={(e) => set('legalAddress', e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder={t('settings.street')}
              value={form.legalStreet}
              onChange={(e) => set('legalStreet', e.target.value)}
            />
          </div>
          <div className="col-md-1">
            <input
              className="form-control"
              placeholder={t('settings.house')}
              value={form.legalHouse}
              onChange={(e) => set('legalHouse', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              placeholder={t('settings.office')}
              value={form.legalOffice}
              onChange={(e) => set('legalOffice', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              placeholder={t('settings.index')}
              value={form.legalIndex}
              onChange={(e) => set('legalIndex', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text">+7</span>
              <input
                className="form-control"
                placeholder={t('settings.orgPhone')}
                value={form.orgPhone}
                onChange={(e) => set('orgPhone', e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </div>
          </div>
        </div>

        <h6 className="fw-semibold mb-2">{t('settings.factAddress')}</h6>
        <div className="row g-3">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder={t('settings.factAddress')}
              value={form.factAddress}
              onChange={(e) => set('factAddress', e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder={t('settings.street')}
              value={form.factStreet}
              onChange={(e) => set('factStreet', e.target.value)}
            />
          </div>
          <div className="col-md-1">
            <input
              className="form-control"
              placeholder={t('settings.house')}
              value={form.factHouse}
              onChange={(e) => set('factHouse', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              placeholder={t('settings.office')}
              value={form.factOffice}
              onChange={(e) => set('factOffice', e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              placeholder={t('settings.index')}
              value={form.factIndex}
              onChange={(e) => set('factIndex', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 align-items-center mb-4">
        <button type="submit" className="btn btn-teal px-4">{t('settings.saveChanges')}</button>
        {saved && <span className="text-success small">{t('settings.saved')}</span>}
        <button type="button" className="btn btn-outline-danger ms-auto" disabled>{t('settings.deleteAccount')}</button>
      </div>
    </form>
  );
}