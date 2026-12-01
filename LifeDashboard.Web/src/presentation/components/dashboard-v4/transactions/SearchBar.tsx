interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <input
      aria-label="搜尋備註或分類"
      className="transactions-toolbar__search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="搜尋備註或分類"
    />
  );
}
