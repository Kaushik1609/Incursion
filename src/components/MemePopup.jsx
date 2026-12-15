import React, { useState, useEffect } from 'react';
import { X, Shuffle } from 'lucide-react';

const MEMES = [
  {
    top: 'ME: I WILL EAT HEALTHY TODAY',
    bottom: 'ALSO ME AT 11PM: ORDERS 3 PIZZAS',
    img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
  },
  {
    top: 'WAITING FOR MY FOODVERSE ORDER',
    bottom: 'LIKE IT HAS BEEN 47 YEARS',
    img: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=600&q=80',
  },
  {
    top: 'WHEN SOMEONE SAYS',
    bottom: '"CAN I HAVE ONE FRY?"',
    img: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=600&q=80',
  },
  {
    top: 'CHECKING THE FRIDGE',
    bottom: 'FOR THE 12TH TIME EXPECTING NEW FOOD',
    img: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=600&q=80',
  },
  {
    top: 'MY DIET STARTS TOMORROW',
    bottom: 'SAID EVERY DAY SINCE 2021',
    img: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80',
  },
];

export default function MemePopup() {
  const [activeMeme, setActiveMeme] = useState(null);

  const pickRandomMeme = () => {
    const idx = Math.floor(Math.random() * MEMES.length);
    setActiveMeme(MEMES[idx]);
  };

  useEffect(() => {
    const handleGlobalImageClick = (e) => {
      if (e.target.tagName === 'IMG' && !e.target.closest('.meme-popup-modal')) {
        e.preventDefault();
        e.stopPropagation();
        pickRandomMeme();
      }
    };

    document.addEventListener('click', handleGlobalImageClick, true);
    return () => document.removeEventListener('click', handleGlobalImageClick, true);
  }, []);

  if (!activeMeme) return null;

  return (
    <div className="meme-popup-overlay" onClick={() => setActiveMeme(null)}>
      <div className="meme-popup-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="meme-popup-close"
          onClick={() => setActiveMeme(null)}
          aria-label="Close meme"
        >
          <X size={20} />
        </button>

        <div className="meme-frame">
          <img src={activeMeme.img} alt="Food meme" />
          <div className="meme-caption meme-caption--top">{activeMeme.top}</div>
          <div className="meme-caption meme-caption--bottom">{activeMeme.bottom}</div>
        </div>

        <div className="meme-popup-actions">
          <button className="btn btn-primary btn-sm" onClick={pickRandomMeme}>
            <Shuffle size={15} /> Another Meme!
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => setActiveMeme(null)}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
