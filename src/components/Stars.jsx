import { useId } from 'react';

export function Stars({ value = 0, count = 0 }) {
  if (!count) return <span className="stars none">New</span>;
  return (
    <span className="stars" role="img" aria-label={`${value.toFixed(1)} out of 5 stars from ${count} ${count === 1 ? 'review' : 'reviews'}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? 'on' : ''} aria-hidden="true">★</span>
      ))}
      <small>{value.toFixed(1)} ({count})</small>
    </span>
  );
}

export function StarInput({ value, onChange }) {
  const name = useId();
  return (
    <fieldset className="star-input">
      <legend>Your rating</legend>
      {[1, 2, 3, 4, 5].map((i) => (
        <label key={i} className={i <= value ? 'on' : ''}>
          <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} />
          <span aria-hidden="true">★</span>
          <span className="sr">{i} {i === 1 ? 'star' : 'stars'}</span>
        </label>
      ))}
    </fieldset>
  );
}
