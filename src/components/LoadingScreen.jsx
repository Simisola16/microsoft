import { useEffect } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen({
  fullScreen = false,
  showLogo = false,
  message = 'Loading page, please wait...',
}) {
  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = 'hidden';
    
    // Re-enable scrolling on unmount
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className={`global-loader-overlay${fullScreen ? ' is-fullscreen' : ''}`}>
      <div className="loader-content">
        {showLogo && (
          <img
            src="/microsoft-logo.svg"
            alt="Microsoft"
            width="108"
            height="24"
            className="loader-ms-logo"
          />
        )}
        <div className="loader-text">{message}</div>
        <div className="ms-spinner-ring" role="progressbar" aria-label={message} />
      </div>
    </div>
  );
}
