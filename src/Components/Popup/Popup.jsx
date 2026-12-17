import React from 'react';

// Popup — a simple modal dialog used to confirm completed actions,
// for example that a review has been submitted.
function Popup({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div className="popup-overlay" role="dialog" aria-modal="true">
      <div className="popup-box">
        {children}
        <button type="button" className="btn btn-primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

export default Popup;
