import React from 'react';
import { X } from 'lucide-react';
import { useFoodVerse } from '../context/FoodVerseContext';

export default function VideoPopup() {
  const { videoPopupOpen, setVideoPopupOpen } = useFoodVerse();

  if (!videoPopupOpen) return null;

  return (
    <div
      className="meme-popup-overlay"
      onClick={(e) => {
        e.stopPropagation();
        setVideoPopupOpen(false);
      }}
    >
      <div className="meme-popup-modal video-popup-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="meme-popup-close"
          onClick={(e) => {
            e.stopPropagation();
            setVideoPopupOpen(false);
          }}
          aria-label="Close video"
        >
          <X size={20} />
        </button>

        <h3 style={{ marginBottom: 10, textAlign: 'center' }}>SURPRISE VIDEO!!</h3>

        <div className="meme-frame">
          <video
            src="/videos/surprise.mp4"
            controls
            autoPlay
            playsInline
            style={{ width: '100%', maxHeight: 380, display: 'block', background: '#000' }}
          />
        </div>

        <div className="meme-popup-actions" style={{ justifyContent: 'center' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              setVideoPopupOpen(false);
            }}
          >
            Close Video
          </button>
        </div>
      </div>
    </div>
  );
}
