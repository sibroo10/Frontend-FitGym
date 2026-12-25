import { useEffect, useState } from 'react';

export default function SearchFilter({
  searchValue = '',
  placeholder = 'Cari data...',
  onSearchChange,
  debounceMs = 400,
  children,
}) {
  const [inputValue, setInputValue] = useState(searchValue);

  useEffect(() => {
    setInputValue(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (inputValue === searchValue) return undefined;
    const timer = window.setTimeout(() => {
      onSearchChange?.(inputValue);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [inputValue, searchValue, onSearchChange, debounceMs]);

  return (
    <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2 mb-3">
      <div className="position-relative flex-grow-1" style={{ maxWidth: 380 }}>
        <i
          className="bi bi-search position-absolute top-50 translate-middle-y text-cosmic-muted"
          style={{ left: '0.9rem' }}
        />
        <input
          type="search"
          className="form-control ps-5"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
      </div>
      <div className="d-flex flex-wrap align-items-center gap-2">{children}</div>
    </div>
  );
}
