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
      <header className={back ? styles.header : `${styles.header} ${styles.withoutBack}`}>
        {back ? <BackLink href={back.href} label={back.label} /> : null}
        <h1 className={styles.title}>{title}</h1>
        {action ? <div className={styles.action}>{action}</div> : null}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
