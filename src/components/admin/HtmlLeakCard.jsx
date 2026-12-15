import React, { useState, useRef, useEffect } from 'react';

/**
 * Wraps an Admin panel/card so clicking it has a chance (or toggles)
 * to briefly expose raw HTML code instead of the rendered UI (~20-30% of admin page).
 */
export default function HtmlLeakCard({ htmlSnippet, className = '', children }) {
  const [leaked, setLeaked] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (e) => {
    // Don't hijack clicks on actual interactive links/buttons
    if (e.target.closest('a, button, select, input')) return;

    if (leaked) {
      setLeaked(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    setLeaked(true);
    timerRef.current = setTimeout(() => {
      setLeaked(false);
    }, 4500);
  };

  return (
    <div className={`${className} html-leak-host`} onClick={handleClick}>
      {leaked ? (
        <div className="html-leak-box">
          <span className="html-leak-tag">&lt;!-- RAW_HTML_LEAK // CLICK TO RESTORE --&gt;</span>
          <pre><code>{htmlSnippet}</code></pre>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
