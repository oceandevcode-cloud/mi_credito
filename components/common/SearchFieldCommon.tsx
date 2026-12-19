import { IconCommon } from '@/components/common/IconCommon';
import styles from '@/components/common/SearchFieldCommon.module.css';

interface SearchFieldCommonProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchFieldCommon({ label, placeholder, value, onChange }: SearchFieldCommonProps) {
  return (
    <label className={styles.search}>
      <IconCommon name="search" size={17} />
      <input
        type="search"
        className={styles.input}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={event => onChange(event.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
    </label>
  );
}
