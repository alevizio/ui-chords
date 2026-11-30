"use client"

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import Link from "next/link"
import type { ReactNode } from "react"
import { PlusIcon } from "../instrument/icons"
import styles from "./community.module.css"

// The steps for making and sharing a loop, kept off the page so it's just the loops.
function HowToAdd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Dialog>
      <DialogTrigger className={className ? `${styles.key} ${className}` : styles.key}>
        <PlusIcon />
        How to add yours
      </DialogTrigger>
      <DialogBackdrop className={styles.backdrop} />
      <DialogContent className={styles.howTo}>
        <div className={styles.howToHeader}>
          <DialogTitle className={styles.howToTitle}>How to add yours</DialogTitle>
          <DialogClose className={`${styles.key} ${styles.close}`} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
            </svg>
          </DialogClose>
        </div>
        <div className={styles.howToBody}>{children}</div>
        <Link href="/" className={`${styles.key} ${styles.openApp}`}>
          Open ui-chords
        </Link>
      </DialogContent>
    </Dialog>
  )
}

export { HowToAdd }
