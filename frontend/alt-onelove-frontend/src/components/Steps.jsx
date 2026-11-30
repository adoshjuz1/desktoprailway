import { Fragment } from 'react';
import { useI18n } from '../i18n/context';

const STEP_KEYS = ['steps.search', 'steps.seats', 'steps.booking', 'steps.payment', 'steps.order'];

// Хлебные крошки оформления заказа, один компонент на все страницы.
// current — номер активного шага (0–4).
// onStepClick(i) — необязательный: если передан, пройденные шаги становятся кнопками.
export default function Steps({ current, onStepClick, className = 'mb-4' }) {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t('steps.aria')}
      className={`d-flex flex-wrap gap-2 align-items-center small ${className}`}
    >
      {STEP_KEYS.map((stepKey, i) => {
        const title = t(stepKey);
        const done = i < current;
        const active = i === current;
        const content = (
          <>
            {done && <i className="bi bi-check-lg me-1"></i>}
            {title}
          </>
        );

        return (
          <Fragment key={stepKey}>
            {done && onStepClick ? (
              <button
                type="button"
                className="btn btn-link p-0 text-success text-decoration-none"
                style={{ fontSize: 'inherit' }}
                onClick={() => onStepClick(i)}
              >
                {content}
              </button>
            ) : (
              <span
                className={done ? 'text-success' : active ? 'fw-bold' : 'text-muted'}
                style={active ? { color: 'var(--accent-teal)' } : undefined}
                aria-current={active ? 'step' : undefined}
              >
                {content}
              </span>
            )}
            {i < STEP_KEYS.length - 1 && <i className="bi bi-chevron-right text-muted"></i>}
          </Fragment>
        );
      })}
    </nav>
  );
}