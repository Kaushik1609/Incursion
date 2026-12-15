import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useFoodVerse } from '../context/FoodVerseContext';

export default function Toast() {
  const { toast } = useFoodVerse();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className={`fv-toast ${isError ? 'fv-toast--error' : 'fv-toast--success'}`} role="status">
      {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}
