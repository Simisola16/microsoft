import { useEffect } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen() {
  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = 'hidden';
    
    // Re-enable scrolling on unmount
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className="global-loader-overlay">
      <div className="loader-content">
        <div className="loader-text">Loading page, please wait...</div>
        <div className="ms-spinner-ring" role="progressbar" aria-label="Loading page, please wait" />
      </div>
    </div>
  );
}
