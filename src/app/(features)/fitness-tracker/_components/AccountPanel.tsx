'use client';

import { LogOut } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { AccountIdentity } from '@/lib/account-identity';
import { authStrings } from '@/lib/strings/auth';
import styles from './AccountPanel.module.css';

export function AccountPanel({ initials, displayName }: AccountIdentity) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return undefined;
    }
    function closeOnBackdrop(event: Event) {
      if (event.target === dialog) {
        dialog?.close();
      }
    }
    dialog.addEventListener('click', closeOnBackdrop);
    return () => dialog.removeEventListener('click', closeOnBackdrop);
  }, []);

  function open() {
    dialogRef.current?.showModal();
    panelRef.current?.focus();
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-label={authStrings.account}
        onClick={open}
      >
        {initials}
      </button>
      <dialog ref={dialogRef} className={styles.dialog}>
        <div ref={panelRef} className={styles.panel} tabIndex={-1}>
          <div className={styles.who}>
            <span className={styles.avatar} aria-hidden="true">
              {initials}
            </span>
            <span className={styles.names}>
              <span className={styles.label}>{authStrings.signedInAs}</span>
              <span className={styles.name}>{displayName}</span>
            </span>
          </div>
          <form className={styles.signOutForm} method="post" action="/api/auth/sign-out">
            <button className={styles.signOut} type="submit">
              <LogOut className={styles.icon} aria-hidden="true" />
              {authStrings.signOut}
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
