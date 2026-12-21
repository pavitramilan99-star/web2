import { useState } from 'react';
import { HOBBY_CATEGORIES } from '../../utils/hobbies';
import './HobbiesSelector.css';

export default function HobbiesSelector({ value = [], onChange }) {
  const [customHobby, setCustomHobby] = useState('');
  const selected = Array.isArray(value) ? value : [];
  const knownHobbies = new Set(HOBBY_CATEGORIES.flatMap((category) => category.items));
  const otherHobbies = selected.filter((hobby) => !knownHobbies.has(hobby));

  const toggleHobby = (hobby) => {
    onChange(selected.includes(hobby)
      ? selected.filter((item) => item !== hobby)
      : [...selected, hobby]);
  };

  const addCustomHobby = (event) => {
    event.preventDefault();
    const hobby = customHobby.trim();
    if (hobby && !selected.some((item) => item.toLowerCase() === hobby.toLowerCase())) {
      onChange([...selected, hobby]);
    }
    setCustomHobby('');
  };

  return (
    <section className="hobbies-selector" aria-labelledby="hobbies-selector-title">
      <div className="hobbies-selector-heading">
        <div>
          <h3 id="hobbies-selector-title">Hobbies &amp; Interests</h3>
          <p>Choose the things you enjoy. You can select more than one.</p>
        </div>
        <span className="hobbies-selection-count">{selected.length} selected</span>
      </div>

      <div className="hobbies-category-grid">
        {HOBBY_CATEGORIES.map((category) => (
          <section className="hobby-category" key={category.name}>
            <h4>{category.name}</h4>
            <div className="hobby-chip-list">
              {category.items.map((hobby) => {
                const isSelected = selected.includes(hobby);
                return (
                  <button
                    className={`hobby-chip${isSelected ? ' selected' : ''}`}
                    key={hobby}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleHobby(hobby)}
                  >
                    {hobby}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <form className="custom-hobby-form" onSubmit={addCustomHobby}>
        <label htmlFor="custom-hobby">Add another interest</label>
        <div className="custom-hobby-controls">
          <input id="custom-hobby" value={customHobby} onChange={(event) => setCustomHobby(event.target.value)} placeholder="Type an interest" maxLength={60} />
          <button className="btn btn-outline btn-sm" type="submit" disabled={!customHobby.trim()}>Add</button>
        </div>
      </form>

      {otherHobbies.length > 0 && (
        <div className="other-hobbies">
          <h4>Other interests</h4>
          <div className="hobby-chip-list">
            {otherHobbies.map((hobby) => (
              <button className="hobby-chip selected" key={hobby} type="button" aria-label={`Remove ${hobby}`} onClick={() => toggleHobby(hobby)}>
                {hobby}<span aria-hidden="true"> ×</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
