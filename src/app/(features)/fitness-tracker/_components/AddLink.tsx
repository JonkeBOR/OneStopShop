import { Plus } from 'lucide-react';
import Link from 'next/link';
import styles from './AddLink.module.css';

type AddLinkProps = { href: string; label: string };

export function AddLink({ href, label }: AddLinkProps) {
  return (
    <Link className={styles.link} href={href} aria-label={label}>
      <span className={styles.circle}>
        <Plus className={styles.icon} aria-hidden="true" />
      </span>
    </Link>
  );
}

type AddButtonProps = { label: string; onClick: () => void };

export function AddButton({ label, onClick }: AddButtonProps) {
  return (
    <button type="button" className={styles.button} aria-label={label} onClick={onClick}>
      <span className={styles.circle}>
        <Plus className={styles.icon} aria-hidden="true" />
      </span>
    </button>
  );
}
