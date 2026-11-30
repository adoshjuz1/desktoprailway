import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ThemeProvider, useTheme } from './ThemeContext';
import { ToastProvider } from './ToastContext';
import { LanguageProvider } from './i18n/LanguageProvider';
import { useI18n } from './i18n/context';
import { useToast, flashToast } from './toast';
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import NewsListPage from './pages/NewsListPage';
import PostDetailPage from './pages/PostDetailPage';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import ProfileLayout from './pages/ProfileLayout';
import Mytickets from './pages/Mytickets';
import InsurancePage from './pages/InsurancePage';
import SavedPassengersPage from './pages/SavedPassengersPage';
import LoyaltyPage from './pages/LoyaltyPage';
import PaymentCardsPage from './pages/PaymentCardsPage';
import Profilesettings from './pages/Profilesettings';
import { newsApi, NEWS_API_URL, apiErrorMessage } from './api';

function Navigation() {
  const { lang, setLang, t, langKey } = useI18n();
  const [currentUser, setCurrentUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  
  const profileRef = useRef(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Ошибка чтения пользователя из localStorage', e);
      }
    }

    newsApi.get('/api/categories/')
      .then(res => res.data)
      .then(data => {
        const items = data.results || data;
        setCategories(items);
      })
      .catch(err => console.error('Ошибка загрузки категорий в шапке:', err));

    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Язык меняется сразу, без перезагрузки страницы
  const handleLangChange = (e) => setLang(e.target.value);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    setProfileOpen(false);
    window.location.reload();
  };

  // Динамический цвет фона для выпадающих меню: в светлом режиме #0F2C59, в тёмном — темный цвет карточки
  const dropdownBgColor = isDarkMode ? 'var(--card-bg, #1a1d26)' : '#0F2C59';

  return (
    <>
      <style>{`
        .nav-item.dropdown:hover .dropdown-menu-custom {
          display: block !important;
          opacity: 1 !important;
          visibility: visible !important;
        }
        .dropdown-menu-custom {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 0;
          padding-top: 6px;
          z-index: 1100;
        }
        .dropdown-menu-custom .dropdown-content {
          background-color: ${dropdownBgColor} !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          border-radius: 10px !important;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4) !important;
          min-width: 200px;
          overflow: hidden;
        }
        .dropdown-menu-custom .dropdown-item {
          color: #ffffff !important;
          padding: 9px 16px;
          font-size: 13px;
          transition: background-color 0.2s, color 0.2s;
        }
        .dropdown-menu-custom .dropdown-item:hover {
          background-color: var(--accent-teal, #00B4D8) !important;
          color: #000000 !important;
        }

        /* Выпадающее меню профиля адаптированное под режим темы */
        .profile-dropdown-popup {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 8px;
          min-width: 310px;
          background-color: ${dropdownBgColor} !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          border-radius: 12px;
          color: #ffffff !important;
          box-shadow: 0 15px 35px rgba(0,0,0,0.4);
          padding: 16px;
          z-index: 1200;
        }
        .profile-link {
          color: #e2e8f0 !important;
          padding: 10px 12px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          font-size: 13px;
          transition: background 0.2s, color 0.2s;
        }
        .profile-link:hover {
          background-color: rgba(255, 255, 255, 0.12) !important;
          color: var(--accent-teal, #00B4D8) !important;
        }
      `}</style>

      <nav className="navbar navbar-expand-lg navbar-dark navbar-custom position-relative" style={{ backgroundColor: 'var(--nav-bg, #0F2C59)', fontSize: '13px', padding: '4px 8px', borderBottom: '2px solid var(--accent-teal, #00B4D8)', zIndex: 1090 }}>
        <div className="container-fluid px-2">
          {/* Слева: Выбор языка + Иконка собачки (Профиль) + ALT ONE LOVE */}
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center">
              <i className="bi bi-globe text-white-50 me-1" style={{ fontSize: '12px' }}></i>
              <select 
                className="lang-select" 
                style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', padding: '1px 4px', fontSize: '12px' }}
                value={lang} 
                onChange={handleLangChange}
              >
                <option value="ru" className="text-dark">RUS</option>
                <option value="kz" className="text-dark">KAZ</option>
                <option value="en" className="text-dark">ENG</option>
              </select>
            </div>

            {/* Профиль по клику */}
            {currentUser ? (
              <div className="position-relative" ref={profileRef}>
                <button 
                  className="btn p-0 border-0 d-flex align-items-center justify-content-center"
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                    border: '1px solid var(--accent-teal, #00B4D8)', 
                    cursor: 'pointer', 
                    overflow: 'hidden' 
                  }}
                  title={t('nav.profile')}
                >
                  <span style={{ fontSize: '18px', lineHeight: '1' }}>🐶</span>
                </button>

                {profileOpen && (
                  <div className="profile-dropdown-popup">
                    {/* Шапка профиля */}
                    <div className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom border-white-50">
                      <div className="d-flex align-items-center gap-2 overflow-hidden">
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" 
                          style={{ width: '38px', height: '38px', backgroundColor: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}
                        >
                          <span style={{ fontSize: '22px' }}>🐶</span>
                        </div>
                        <div className="overflow-hidden">
                          <div className="fw-bold text-white text-truncate" style={{ fontSize: '14px', lineHeight: '1.2' }}>
                            {currentUser.full_name || currentUser.username}
                          </div>
                          <small className="text-white-50 text-truncate d-block" style={{ fontSize: '11px' }}>
                            {currentUser.email || currentUser.username}
                          </small>
                        </div>
                      </div>
                      <button 
                        onClick={handleLogout} 
                        className="btn btn-link text-danger p-0 text-decoration-none fw-bold flex-shrink-0 ms-2"
                        style={{ fontSize: '12px' }}
                      >
                        {t('nav.logout')}
                      </button>
                    </div>

                    {/* Мои заказы */}
                    <div className="mb-2">
                      <div className="fw-bold small mb-1 text-white-50 px-1">{t('nav.myOrders')}</div>
                      <Link to="/my-tickets" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-train-front" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.railTickets')}
                      </Link>
                    </div>

                    <div className="border-bottom border-white-50 mb-2" style={{ opacity: 0.3 }}></div>

                    {/* Остальные разделы */}
                    <div className="d-flex flex-column gap-1">
                      <Link to="/insurance" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-shield-check" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.insurance')}
                      </Link>

                      <Link to="/saved-passengers" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-people" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.savedPassengers')}
                      </Link>

                      <Link to="/loyalty" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-gift" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.loyalty')}
                      </Link>

                      <Link to="/payment-cards" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-credit-card" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.paymentCards')}
                      </Link>

                      <Link to="/profile-settings" className="profile-link" onClick={() => setProfileOpen(false)}>
                        <i className="bi bi-gear" style={{ color: 'var(--accent-teal, #00B4D8)' }}></i> {t('nav.profileSettings')}
                      </Link>

                      {currentUser.is_staff && (
                        <a 
                          href={`${NEWS_API_URL}/admin/`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="profile-link fw-bold text-warning"
                          onClick={() => setProfileOpen(false)}
                        >
                          <i className="bi bi-shield-lock-fill"></i> {t('nav.admin')}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button className="btn btn-outline-light btn-sm py-0 px-2" style={{ fontSize: '12px' }} data-bs-toggle="modal" data-bs-target="#authModal">
                <i className="bi bi-person-fill me-1"></i>{t('nav.login')}
              </button>
            )}

            <Link className="navbar-brand fw-bold ms-1 mb-0 p-0" style={{ fontSize: '16px', color: 'var(--accent-teal, #00B4D8)' }} to="/">
              <i className="bi bi-heart-fill me-1 text-danger"></i>ALT ONE LOVE
            </Link>
          </div>

          {/* Гамбургер */}
          <button className="navbar-toggler py-0 px-1" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon" style={{ width: '1em', height: '1em' }}></span>
          </button>

          {/* Справа: Навигация */}
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center gap-3">
              <li className="nav-item">
                <Link className="nav-link py-0 text-white" to="/"><i className="bi bi-house-door me-1"></i>{t('nav.home')}</Link>
              </li>

              {/* Выпадающее меню: Новости КТЖ */}
              <li className="nav-item dropdown position-relative">
                <Link className="nav-link py-0 text-white d-flex align-items-center gap-1" to="/ktz-news">
                  <i className="bi bi-newspaper me-1"></i>{t('nav.ktzNews')} <i className="bi bi-chevron-down" style={{ fontSize: '10px' }}></i>
                </Link>
                <div className="dropdown-menu-custom">
                  <div className="dropdown-content">
                    <Link className="dropdown-item d-block" to="/ktz-news">{t('nav.allKtz')}</Link>
                    {categories.length > 0 && <div className="border-bottom border-white-50 my-1 opacity-25"></div>}
                    {categories.map(cat => {
                      const catName = cat[`name_${langKey}`] || cat.name_rus || cat.name;
                      return (
                        <Link key={cat.id} className="dropdown-item d-block" to={`/ktz-news?category=${cat.id}`}>
                          {catName}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </li>

              {/* Выпадающее меню: Новости Alt University */}
              <li className="nav-item dropdown position-relative">
                <Link className="nav-link py-0 text-white d-flex align-items-center gap-1" to="/uni-news">
                  <i className="bi bi-mortarboard-fill me-1"></i>{t('nav.uniNews')} <i className="bi bi-chevron-down" style={{ fontSize: '10px' }}></i>
                </Link>
                <div className="dropdown-menu-custom">
                  <div className="dropdown-content">
                    <Link className="dropdown-item d-block" to="/uni-news">{t('nav.allTopics')}</Link>
                    {categories.length > 0 && <div className="border-bottom border-white-50 my-1 opacity-25"></div>}
                    {categories.map(cat => {
                      const catName = cat[`name_${langKey}`] || cat.name_rus || cat.name;
                      return (
                        <Link key={cat.id} className="dropdown-item d-block" to={`/uni-news?category=${cat.id}`}>
                          {catName}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </li>

              <li className="nav-item">
                <button 
                  className="theme-toggle-btn" 
                  onClick={toggleTheme} 
                  title={t('nav.toggleTheme')}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '3px 8px', borderRadius: '4px', fontSize: '14px', cursor: 'pointer' }}
                >
                  <i className={`bi ${isDarkMode ? 'bi-sun-fill text-warning' : 'bi-moon-stars-fill'}`}></i>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}

// Глобальное модальное окно авторизации
function GlobalAuthModal() {
  const toast = useToast();
  const { t, ts } = useI18n();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await newsApi.post('/api/login/', { username: loginEmail, password: loginPassword });

      localStorage.setItem('user', JSON.stringify(data));
      // страница перезагрузится, поэтому сообщение показываем уже после перезагрузки
      flashToast('success', t('auth.loginSuccess'));
      window.location.reload();
    } catch (err) {
      toast.error(ts(apiErrorMessage(err, t('auth.loginError'))));
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      await newsApi.post('/api/register/', {
        username: regEmail, email: regEmail, password: regPassword, full_name: regFullName
      });

      toast.success(t('auth.registerSuccess'));
      setRegFullName('');
      setRegEmail('');
      setRegPassword('');
    } catch (err) {
      toast.error(ts(apiErrorMessage(err, t('auth.registerError'))));
    }
  };

  return (
    <div className="modal fade" id="authModal" tabIndex="-1" aria-labelledby="authModalLabel" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content" style={{ backgroundColor: '#0F2C59', color: '#ffffff', border: '1px solid rgba(255,255,255,0.2)' }}>
          <div className="modal-header border-bottom border-white-50">
            <h5 className="modal-title fw-bold" id="authModalLabel">
              <i className="bi bi-person-circle me-2" style={{ color: 'var(--accent-teal)' }}></i>{t('auth.title')}
            </h5>
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div className="modal-body p-4">
            <ul className="nav nav-pills nav-justified mb-3" id="authTab" role="tablist">
              <li className="nav-item" role="presentation">
                <button className="nav-link active" id="login-tab" data-bs-toggle="tab" data-bs-target="#login-tab-pane" type="button" role="tab">{t('auth.tabLogin')}</button>
              </li>
              <li className="nav-item" role="presentation">
                <button className="nav-link" id="register-tab" data-bs-toggle="tab" data-bs-target="#register-tab-pane" type="button" role="tab">{t('auth.tabRegister')}</button>
              </li>
            </ul>

            <div className="tab-content" id="authTabContent">
              <div className="tab-pane fade show active" id="login-tab-pane" role="tabpanel" tabIndex="0">
                <form onSubmit={handleLoginSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">{t('auth.emailOrLogin')}</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="example@mail.kz" 
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">{t('auth.password')}</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-lock"></i></span>
                      <input 
                        type="password" 
                        className="form-control" 
                        placeholder="••••••••" 
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-teal w-100 fw-bold py-2">{t('auth.submitLogin')}</button>
                </form>
              </div>

              <div className="tab-pane fade" id="register-tab-pane" role="tabpanel" tabIndex="0">
                <form onSubmit={handleRegisterSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">{t('auth.fullName')}</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-person"></i></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder={t('auth.fullNamePlaceholder')} 
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Email</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                      <input 
                        type="email" 
                        className="form-control" 
                        placeholder="example@mail.kz" 
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">{t('auth.password')}</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-lock"></i></span>
                      <input 
                        type="password" 
                        className="form-control" 
                        placeholder={t('auth.passwordPlaceholder')} 
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-teal w-100 fw-bold py-2">{t('auth.submitRegister')}</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppFooter() {
  const { t } = useI18n();
  return (
    <footer className="bg-dark text-white py-3 mt-5">
      <div className="container text-center">
        <p className="mb-0 small opacity-75">{t('footer.copyright')}</p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
      <ToastProvider>
      <Router>
        <Navigation />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/seats" element={<SeatSelectionPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/ktz-news" element={<NewsListPage key="ktz" source="ktz" />} />
          <Route path="/uni-news" element={<NewsListPage key="alt" source="alt" />} />
          <Route path="/post/:id" element={<PostDetailPage />} />

          <Route element={<ProfileLayout />}>
            <Route path="/my-tickets" element={<Mytickets />} />
            <Route path="/insurance" element={<InsurancePage />} />
            <Route path="/saved-passengers" element={<SavedPassengersPage />} />
            <Route path="/loyalty" element={<LoyaltyPage />} />
            <Route path="/payment-cards" element={<PaymentCardsPage />} />
            <Route path="/profile-settings" element={<Profilesettings />} />
          </Route>
        </Routes>

        <GlobalAuthModal />

        <AppFooter />
      </Router>
      </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}