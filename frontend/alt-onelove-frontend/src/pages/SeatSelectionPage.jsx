import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Steps from '../components/Steps';
import { useI18n } from '../i18n/context';
import { dayAndDate, formatDuration, isoDate, parseIsoDate } from '../i18n/format';

export default function SeatSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, tc, tcar, locale } = useI18n();
  const carriageScrollRef = useRef(null);

  const passedTrain = location.state?.train;
  const initialCarriageType = location.state?.carriageType || 'coupe';
  const fromCity = location.state?.fromCity || 'Алматы';
  const toCity = location.state?.toCity || 'Атырау';
  const selectedDate = location.state?.date || '2026-10-14';

  const depTimeVal = passedTrain?.departure_time || '22:30';
  const durationVal = passedTrain?.duration_text || '51ч 59м';

  // Дата прибытия: отправление плюс длительность в пути (текст сервера вида «40ч 40м»)
  const departureDay = parseIsoDate(selectedDate);
  const getArrivalDay = () => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const [depH, depM] = depTimeVal.split(':').map(Number);
    const hours = Number((durationVal.match(/(\d+)ч/) || [])[1] || 0);
    const minutes = Number((durationVal.match(/(\d+)м/) || [])[1] || 0);
    const arrival = new Date(new Date(year, month - 1, day, depH, depM).getTime() + (hours * 60 + minutes) * 60000);
    return Number.isNaN(arrival.getTime()) ? departureDay : arrival;
  };
  const arrivalDay = getArrivalDay();
  const formattedDepDate = dayAndDate(locale, departureDay);
  const formattedArrDate = dayAndDate(locale, arrivalDay);

  const trainData = {
    number: passedTrain?.number || '041Ц',
    departureTime: depTimeVal,
    departureDate: formattedDepDate,
    departureStation: fromCity,
    arrivalTime: passedTrain?.arrival_time || '02:29',
    arrivalDate: formattedArrDate,
    arrivalStation: toCity,
    duration: durationVal,
    coupePrice: passedTrain?.coupe_price || 25711,
    coupeSeatsTotal: passedTrain?.coupe_seats_total ?? 180,
    platskartPrice: passedTrain?.platskart_price || 18014,
    platskartSeatsTotal: passedTrain?.platskart_seats_total ?? 270
  };

  const [selectedCarriageType, setSelectedCarriageType] = useState(initialCarriageType);
  const allCarriages = passedTrain?.carriages || [];

  const coupeCarriages = allCarriages
    .filter(c => c.type === 'Купе')
    .map(c => ({
      number: String(c.number),
      type: 'Купе',
      rawNumber: c.number,
      price: c.price,
      seatsLeft: c.seats_left,
      seats: c.seats || []
    }));

  const platskartCarriages = allCarriages
    .filter(c => c.type === 'Плацкарт')
    .map(c => ({
      number: String(c.number),
      type: 'Плацкарт',
      rawNumber: c.number,
      price: c.price,
      seatsLeft: c.seats_left,
      seats: c.seats || []
    }));

  const currentCarriages = selectedCarriageType === 'coupe' ? coupeCarriages : platskartCarriages;

  const [activeCarriage, setActiveCarriage] = useState(currentCarriages[0] || null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatFilter, setSeatFilter] = useState('all');

  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const checkScroll = () => {
    if (carriageScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carriageScrollRef.current;
      setShowLeftArrow(scrollLeft > 10);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    if (currentCarriages.length > 0) {
      setActiveCarriage(currentCarriages[0]);
      setSelectedSeats([]);
    }
    setTimeout(checkScroll, 100);
  }, [selectedCarriageType, passedTrain]);

  const scrollCarriages = (direction) => {
    if (carriageScrollRef.current) {
      carriageScrollRef.current.scrollBy({
        left: direction === 'left' ? -250 : 250,
        behavior: 'smooth'
      });
      setTimeout(checkScroll, 250);
    }
  };

  const handleCarriageTypeChange = (type) => {
    setSelectedCarriageType(type);
    const newCarriages = type === 'coupe' ? coupeCarriages : platskartCarriages;
    setActiveCarriage(newCarriages[0] || null);
    setSelectedSeats([]);
    if (carriageScrollRef.current) {
      carriageScrollRef.current.scrollLeft = 0;
    }
    setTimeout(checkScroll, 100);
  };

  const seatsMap = {};
  (activeCarriage?.seats || []).forEach(s => {
    seatsMap[s.number] = s;
  });

  const toggleSeat = (seatNum) => {
    const seatObj = seatsMap[seatNum];
    if (!seatObj || seatObj.is_occupied) return;
    if (selectedSeats.includes(seatNum)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatNum));
    } else {
      setSelectedSeats([...selectedSeats, seatNum].sort((a, b) => a - b));
    }
  };

  const totalPrice = selectedSeats.length * (activeCarriage?.price || 0);
  const carriageLabel = (car) => `${car.rawNumber} ${tcar(car.type)}`;

  const goToBooking = () => {
    navigate('/booking', {
      state: {
        trainId: passedTrain?.id,
        trainNumber: trainData.number,
        date: selectedDate,
        fromCity,
        toCity,
        departureTime: trainData.departureTime,
        departureDate: trainData.departureDate,
        arrivalTime: trainData.arrivalTime,
        arrivalDate: trainData.arrivalDate,
        departureDateIso: selectedDate,
        arrivalDateIso: isoDate(arrivalDay),
        carriageNumber: activeCarriage?.rawNumber,
        carriageType: activeCarriage?.type,
        seats: selectedSeats.map(n => ({
          number: n,
          price: seatsMap[n]?.price ?? activeCarriage?.price ?? 0
        }))
      }
    });
  };

  const renderSeatBox = (num) => {
    const seat = seatsMap[num];
    if (!seat) return <div style={{ width: 34, height: 34 }} />;

    const isOccupied = seat.is_occupied;
    const isSelected = selectedSeats.includes(num);
    const isBottom = num % 2 !== 0; 

    if (seatFilter === 'bottom' && !isBottom) {
      return (
        <div 
          className="d-flex flex-column align-items-center justify-content-center rounded" 
          style={{ width: 34, height: 34, backgroundColor: 'var(--border-color)', opacity: 0.5, fontSize: '11px', color: 'var(--text-color)' }}
        >
          {num}
        </div>
      );
    }

    let bg = 'var(--seat-free)'; 
    if (isOccupied) bg = 'var(--seat-busy)';
    if (isSelected) bg = 'var(--seat-selected)'; 

    return (
      <div 
        onClick={() => toggleSeat(num)}
        className="d-flex flex-column align-items-center justify-content-center rounded cursor-pointer position-relative"
        style={{ 
          width: 34, 
          height: 34, 
          backgroundColor: bg, 
          color: '#fff',
          fontSize: '11px',
          fontWeight: 'bold',
          opacity: isOccupied ? 0.4 : 1,
          border: isSelected ? '2px solid var(--text-color)' : 'none'
        }}
      >
        <span style={{ borderBottom: isBottom ? '1px solid rgba(255, 255, 255, 0.7)' : 'none', paddingBottom: '1px' }}>
          {num}
        </span>
      </div>
    );
  };

  return (
    <div className="container-fluid py-4 px-md-5" style={{ color: 'var(--text-color)' }}>
      
      <div className="container mb-3 px-0">
        <Steps current={1} className="mb-0" onStepClick={(i) => navigate(i - 1)} />
      </div>

      <div className="row g-4">
        {/* ЛЕВАЯ ЧАСТЬ */}
        <div className="col-lg-9">
          
          {/* ШАПКА РЕЙСА */}
          <div className="p-4 rounded-3 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            
            {/* Блок рейса (слева) */}
            <div className="d-flex align-items-start gap-4">
              
              {/* Отправление */}
              <div className="d-flex flex-column">
                <div className="mb-1">
                  <span className="badge bg-secondary" style={{ fontSize: '13px' }}>{trainData.number}</span>
                </div>
                <div className="fw-bold fs-3">{trainData.departureTime}</div>
                <div className="small text-muted">{trainData.departureDate}</div>
                <div className="small fw-semibold">{tc(trainData.departureStation)}</div>
              </div>

              {/* Линия длительности */}
              <div className="text-center px-3 d-flex flex-column align-items-center justify-content-center pt-3">
                <div className="small text-muted mb-1">{formatDuration(trainData.duration, t('time.hours'), t('time.minutes'))}</div>
                <div style={{ height: '2px', backgroundColor: 'var(--border-color)', width: '100px' }}></div>
              </div>

              {/* Прибытие */}
              <div className="d-flex flex-column" style={{ paddingTop: '28px' }}>
                <div className="fw-bold fs-3">{trainData.arrivalTime}</div>
                <div className="small text-muted">{trainData.arrivalDate}</div>
                <div className="small fw-semibold">{tc(trainData.arrivalStation)}</div>
              </div>

            </div>

            {/* ПЕРЕКЛЮЧАТЕЛЬ КУПЕ / ПЛАЦКАРТ (справа) */}
            <div className="d-flex gap-2">
              <div 
                onClick={() => handleCarriageTypeChange('coupe')}
                className={`p-3 rounded-3 cursor-pointer text-center border `}
                style={{ 
                  backgroundColor: selectedCarriageType === 'coupe' ? 'var(--accent-soft)' : 'var(--card-inset)', 
                  borderColor: selectedCarriageType === 'coupe' ? 'var(--accent-teal)' : 'var(--border-color)',
                  minWidth: '140px' 
                }}
              >
                <div className="fw-bold small">{t('carriage.coupe')}</div>
                <div className="small text-muted">{t('seats.count', { count: trainData.coupeSeatsTotal })}</div>
                <div className="fw-bold mt-1" style={{ color: 'var(--accent-teal)' }}>{trainData.coupePrice.toLocaleString(locale)} ₸</div>
              </div>

              <div 
                onClick={() => handleCarriageTypeChange('platskart')}
                className={`p-3 rounded-3 cursor-pointer text-center border `}
                style={{ 
                  backgroundColor: selectedCarriageType === 'platskart' ? 'var(--accent-soft)' : 'var(--card-inset)', 
                  borderColor: selectedCarriageType === 'platskart' ? 'var(--accent-teal)' : 'var(--border-color)',
                  minWidth: '140px' 
                }}
              >
                <div className="fw-bold small">{t('carriage.platskart')}</div>
                <div className="small text-muted">{t('seats.count', { count: trainData.platskartSeatsTotal })}</div>
                <div className="fw-bold mt-1" style={{ color: 'var(--accent-teal)' }}>{trainData.platskartPrice.toLocaleString(locale)} ₸</div>
              </div>
            </div>

          </div>

          {/* ВЫБОР ВАГОНА */}
          <h5 className="fw-bold mb-3">{t('seats.chooseCarriage')}</h5>
          <div className="position-relative mb-4">
            {showLeftArrow && (
              <button 
                onClick={() => scrollCarriages('left')}
                className="btn position-absolute top-50 start-0 translate-middle-y z-3 d-flex align-items-center justify-content-center shadow"
                style={{ width: '36px', height: '36px', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '50%', marginLeft: '-12px' }}
              >
                ‹
              </button>
            )}

            <div 
              ref={carriageScrollRef}
              onScroll={checkScroll}
              className="d-flex gap-3 overflow-auto pb-2" 
              style={{ scrollbarWidth: 'none', scrollBehavior: 'smooth' }}
            >
              {currentCarriages.map((car, idx) => {
                const isActive = activeCarriage?.number === car.number;
                return (
                  <div 
                    key={idx} 
                    onClick={() => { setActiveCarriage(car); setSelectedSeats([]); }}
                    className={`p-3 rounded-3 cursor-pointer border flex-shrink-0 `}
                    style={{ 
                      backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--card-bg)', 
                      borderColor: isActive ? 'var(--accent-teal)' : 'var(--border-color)',
                      minWidth: '155px' 
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1 gap-2">
                      <span className="fw-bold text-nowrap">{carriageLabel(car)}</span>
                      <span className="fw-bold text-nowrap" style={{ color: 'var(--accent-teal)' }}>{car.price.toLocaleString(locale)} ₸</span>
                    </div>
                    <div className="small text-muted">{t('seats.count', { count: car.seatsLeft })}</div>
                  </div>
                );
              })}
            </div>

            {showRightArrow && (
              <button 
                onClick={() => scrollCarriages('right')}
                className="btn position-absolute top-50 end-0 translate-middle-y z-3 d-flex align-items-center justify-content-center shadow"
                style={{ width: '36px', height: '36px', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '50%', marginRight: '-12px' }}
              >
                ›
              </button>
            )}
          </div>

          {/* ИНТЕРАКТИВНАЯ СХЕМА МЕСТ */}
          <div className="p-4 rounded-3" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            <h5 className="fw-bold mb-3">{t('seats.chooseSeats', { carriage: activeCarriage ? carriageLabel(activeCarriage) : t('seats.carriageDefault') })}</h5>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div className="btn-group" role="group">
                <button className={`btn btn-sm ${seatFilter === 'all' ? 'btn-teal' : 'btn-outline-secondary'}`} onClick={() => setSeatFilter('all')}>{t('seats.all')}</button>
                <button className={`btn btn-sm ${seatFilter === 'bottom' ? 'btn-teal' : 'btn-outline-secondary'}`} onClick={() => setSeatFilter('bottom')}>{t('seats.bottomOnly')}</button>
              </div>

              <div className="d-flex align-items-center gap-3 small text-muted">
                <span className="d-flex align-items-center gap-1"><span style={{ width: 12, height: 12, backgroundColor: 'var(--seat-free)', borderRadius: 2 }}></span> {t('seats.available')}</span>
                <span className="d-flex align-items-center gap-1"><span style={{ width: 12, height: 12, backgroundColor: 'var(--seat-selected)', borderRadius: 2 }}></span> {t('seats.selected')}</span>
                <span className="d-flex align-items-center gap-1"><span style={{ width: 12, height: 12, backgroundColor: 'var(--seat-busy)', borderRadius: 2 }}></span> {t('seats.unavailable')}</span>
              </div>
            </div>

            {/* ВАГОННЫЙ БЛОК */}
            <div className="p-4 rounded-3 border border-soft" style={{ backgroundColor: 'var(--card-bg)' }}>
              <div className="d-flex align-items-center justify-content-between w-100">
                
                {/* Левый тамбур */}
                <div className="d-flex gap-1 p-1 rounded border border-soft align-items-center justify-content-center" style={{ backgroundColor: 'var(--card-inset)', height: '76px', padding: '0 6px' }}>
                  <div className="text-muted" title={t('seats.toilet')} style={{ fontSize: '15px' }}>🚻</div>
                  <div className="text-muted" title={t('seats.conductor')} style={{ fontSize: '15px' }}>👨‍✈️</div>
                </div>

                {/* 9 секций купе/плацкарта */}
                <div id="main-sections-block" className="d-flex justify-content-between flex-grow-1 mx-2">
                  {Array.from({ length: 9 }, (_, secIdx) => {
                    const topSeat1 = secIdx * 4 + 2;
                    const topSeat2 = secIdx * 4 + 4;
                    const botSeat1 = secIdx * 4 + 1;
                    const botSeat2 = secIdx * 4 + 3;

                    return (
                      <div key={secIdx} className="d-flex flex-column gap-1 p-1 rounded border border-soft" style={{ backgroundColor: 'var(--card-inset)' }}>
                        <div className="d-flex gap-1">
                          {renderSeatBox(topSeat1)}
                          {renderSeatBox(topSeat2)}
                        </div>
                        <div className="d-flex gap-1">
                          {renderSeatBox(botSeat1)}
                          {renderSeatBox(botSeat2)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Правый тамбур */}
                <div className="d-flex gap-1 p-1 rounded border border-soft align-items-center justify-content-center" style={{ backgroundColor: 'var(--card-inset)', height: '76px', padding: '0 8px' }}>
                  <div className="text-muted" title={t('seats.toilet')} style={{ fontSize: '15px' }}>🚻</div>
                </div>

              </div>

              {/* Боковые места для плацкарта */}
              {activeCarriage?.type === 'Плацкарт' && (
                <div className="mt-3 pt-2 d-flex justify-content-center">
                  <div className="d-flex justify-content-between" style={{ width: 'calc(100% - 110px)', marginLeft: '25px' }}>
                    {Array.from({ length: 18 }, (_, i) => {
                      const seatNum = 54 - i; 
                      return renderSeatBox(seatNum);
                    })}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* ПРАВАЯ ПАНЕЛЬ «МАРШРУТ» */}
        <div className="col-lg-3">
          <div className="card p-4 shadow-sm sticky-top" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', border: '1px solid var(--border-color)', top: '20px' }}>
            <h5 className="fw-bold mb-3 border-bottom border-soft pb-2">{t('seats.route')}</h5>
            <div className="mb-3">
              <div className="fw-bold fs-6">{tc(trainData.departureStation)} ➔ {tc(trainData.arrivalStation)}</div>
              <div className="small text-muted">{trainData.departureDate} {trainData.departureTime} — {trainData.arrivalDate} {trainData.arrivalTime}</div>
            </div>
            <div className="mb-3 border-top border-soft pt-2">
              <div className="small text-muted">{t('seats.selectedCount')}</div>
              <div className="fw-bold">{selectedSeats.join(', ') || t('seats.noneSelected')}</div>
            </div>
            <div className="d-flex justify-content-between align-items-center mb-4 border-top border-soft pt-3">
              <span className="fw-bold fs-5">{t('seats.total')}</span>
              <span className="fw-bold fs-4" style={{ color: 'var(--accent-teal)' }}>{totalPrice.toLocaleString(locale)} ₸</span>
            </div>
            <button 
              className="btn btn-teal w-100 fw-bold py-2"
              disabled={selectedSeats.length === 0}
              onClick={goToBooking}
            >
              {t('seats.continue')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}