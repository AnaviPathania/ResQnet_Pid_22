import { IconShield, IconSiren, IconHeart, IconPulse } from "./Icons.jsx";

const ICONS_BY_TYPE = {
  success: IconShield,
  error: IconSiren,
  emergency: IconSiren,
  info: IconPulse,
  default: IconHeart,
};

function Toast({ message, type = "info", onClose }) {
  const Icon = ICONS_BY_TYPE[type] || ICONS_BY_TYPE.default;

  return (
    <div className={`toast toast--${type}`} role="status">
      <span className="toast__icon-wrap">
        <Icon className="toast__icon" />
      </span>
      <span className="toast__message">{message}</span>
      <button className="toast__close" onClick={onClose} aria-label="Dismiss notification">
        ×
      </button>
      <span className="toast__progress" aria-hidden="true" />
    </div>
  );
}

export default Toast;
