import type { ReactNode } from 'react';
import { BackLink } from './BackLink';
import styles from './Screen.module.css';

type ScreenProps = {
  title: string;
  back: { href: string; label: string } | null;
  action?: ReactNode;
  children: ReactNode;
};

export function Screen({ title, back, action, children }: ScreenProps) {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        {back ? <BackLink href={back.href} label={back.label} /> : null}
        <h1 className={back ? styles.title : `${styles.title} ${styles.titleWithoutBack}`}>
          {title}
        </h1>
        {action ? <div className={styles.action}>{action}</div> : null}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
