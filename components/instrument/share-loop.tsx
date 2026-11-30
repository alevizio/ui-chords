"use client"

import { Dialog, DialogBackdrop, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { Textarea } from "@ui-sdk/react/textarea"
import { useState, type FormEvent } from "react"
import styles from "./instrument.module.css"
import { ABOUT_MAX, TITLE_MAX, UPLOAD_URL } from "./loop-file"

type ShareDetails = { title: string; by: string; about: string }

type ShareDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  progress: number | null
  onSave: (details: ShareDetails) => Promise<boolean>
}

const EMPTY: ShareDetails = { title: "", by: "", about: "" }

// Saving comes first and GitHub second: the page there takes the two files this saves.
function ShareDialog({ open, onOpenChange, progress, onSave }: ShareDialogProps) {
  const [details, setDetails] = useState(EMPTY)
  const [saved, setSaved] = useState(false)
  const saving = progress !== null
  const edit = (patch: Partial<ShareDetails>) => {
    setDetails((current) => ({ ...current, ...patch }))
    setSaved(false)
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    setSaved(await onSave(details))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className={styles.backdrop} />
      <DialogContent className={`${styles.videoDialog} ${styles.shareDialog}`}>
        <form className={styles.shareForm} onSubmit={submit}>
          <div className={styles.videoText}>
            <DialogTitle className={styles.videoTitle}>Share to community</DialogTitle>
            <DialogDescription className={styles.videoFacts}>
              Your loop goes on the community page with your name on it.
            </DialogDescription>
          </div>
          <Field className={`${styles.shareField} ${styles.shareHalf}`}>
            <FieldLabel>Name</FieldLabel>
            <Input
              required
              maxLength={TITLE_MAX}
              autoComplete="off"
              placeholder="Sobremesa"
              value={details.title}
              onValueChange={(title) => edit({ title })}
            />
          </Field>
          <Field className={`${styles.shareField} ${styles.shareHalf}`}>
            <FieldLabel>GitHub username</FieldLabel>
            <Input
              required
              pattern="[A-Za-z0-9][A-Za-z0-9\-]{0,38}"
              title="Letters, numbers and dashes, as on GitHub"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="your-username"
              value={details.by}
              onValueChange={(by) => edit({ by })}
            />
          </Field>
          <Field className={styles.shareField}>
            <FieldLabel>About it</FieldLabel>
            <Textarea
              rows={2}
              maxLength={ABOUT_MAX}
              placeholder="Lo-fi in F major, piano and a bell melody"
              value={details.about}
              onValueChange={(about) => edit({ about })}
            />
          </Field>
          <p className={styles.shareSteps}>
            Save the MP3 and the loop file, then drop both on the GitHub page and propose the change. Your loop shows up
            once it&apos;s merged.
          </p>
          <div className={styles.videoActions}>
            <button
              type="submit"
              className={styles.videoButton}
              data-variant={saved ? undefined : "solid"}
              disabled={saving}
              data-disabled={saving ? "" : undefined}
            >
              {saving ? `Saving ${Math.round(progress * 100)}%` : saved ? "Saved" : "Save files"}
            </button>
            <a
              className={styles.videoButton}
              data-variant={saved ? "solid" : undefined}
              href={UPLOAD_URL}
              target="_blank"
              rel="noopener"
            >
              Open GitHub
            </a>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { ShareDialog, type ShareDetails }
