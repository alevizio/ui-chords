import type { ReactNode } from "react"
import type { Direction } from "@/lib/theory"
import { ClockIcon, DownloadIcon, KeyIcon, MagnetIcon, RecordIcon } from "../instrument/icons"
import instrument from "../instrument/instrument.module.css"
import { UPLOAD_URL } from "../instrument/loop-file"
import styles from "./community.module.css"
import { keyName, progression, type CommunityLoop } from "./loops"

const ARROWS: Record<Direction, string[]> = {
  center: [],
  up: ["↑"],
  "up-right": ["↑", "→"],
  right: ["→"],
  "down-right": ["↓", "→"],
  down: ["↓"],
  "down-left": ["↓", "←"],
  left: ["←"],
  "up-left": ["↑", "←"],
}

function Keys({ children }: { children: string[] }) {
  return (
    <span className={instrument.keycaps}>
      {children.map((key) => (
        <kbd key={key}>{key}</kbd>
      ))}
    </span>
  )
}

function DeviceKey({ label, color, children }: { label: string; color?: "gray" | "red"; children: ReactNode }) {
  return (
    <span className={styles.deviceKey} data-color={color} role="img" aria-label={label}>
      {children}
    </span>
  )
}

function Tutorial({ example, className }: { example: CommunityLoop; className?: string }) {
  const chords = progression(example)
  const steps: { title: string; body: ReactNode; after?: ReactNode }[] = [
    {
      title: "Pick a key and a tempo",
      body: (
        <>
          <DeviceKey label="Tonality" color="gray">
            <KeyIcon />
          </DeviceKey>{" "}
          sets the key and scale, and{" "}
          <DeviceKey label="Rhythm" color="red">
            <ClockIcon />
          </DeviceKey>{" "}
          the tempo and loop length. {example.title} is in {keyName(example.settings)} at {example.settings.tempo} BPM.
        </>
      ),
    },
    {
      title: "Record the chords",
      body: (
        <>
          Pick loop light 1 and press <Keys>{["R"]}</Keys> or{" "}
          <span className={styles.nowrap}>
            <DeviceKey label="Record">
              <RecordIcon />
            </DeviceKey>
            .
          </span>{" "}
          After the four-beat count-in, hold <Keys>{["1"]}</Keys> to <Keys>{["7"]}</Keys> and push the arrows to color
          each chord. {example.title} plays:
        </>
      ),
      after: (
        <ul className={styles.progression} aria-label={`${example.title} chords`}>
          {chords.map((chord) => (
            <li key={chord.symbol}>
              <Keys>{[String(chord.key), ...ARROWS[chord.dir]]}</Keys>
              <span className={styles.chordName}>{chord.symbol}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "Add drums",
      body: (
        <>
          Press <Keys>{["C"]}</Keys>, pick loop light 2 and record again. <Keys>{["1"]}</Keys> to <Keys>{["7"]}</Keys>{" "}
          are kick, clap, snare, hat, tom, rim and open hat.
        </>
      ),
    },
    {
      title: "Add a melody",
      body: (
        <>
          Press <Keys>{["X"]}</Keys> and the keys play single notes of the scale. Pick loop light 3 and record. Push{" "}
          <Keys>{["↑"]}</Keys> for an octave up.
        </>
      ),
    },
    {
      title: "Snap it to the beat",
      body: (
        <>
          <DeviceKey label="Adjust timing">
            <MagnetIcon />
          </DeviceKey>{" "}
          snaps every take to the beat, to the 1/4, 1/8 or 1/16 grid set{" "}
          <span className={styles.nowrap}>
            in{"\u00a0"}
            <DeviceKey label="Rhythm" color="red">
              <ClockIcon />
            </DeviceKey>
            .
          </span>
        </>
      ),
    },
    {
      title: "Share it",
      body: (
        <>
          In the{" "}
          <DeviceKey label="Download">
            <DownloadIcon />
          </DeviceKey>{" "}
          menu, <strong>Share to community</strong> saves your MP3 and its loop file. Drop both on the{" "}
          <a href={UPLOAD_URL} target="_blank" rel="noopener">
            GitHub page
          </a>{" "}
          it links to and propose the change. You need a free GitHub account. Your loop shows up here once it&apos;s
          merged.
        </>
      ),
    },
  ]

  return (
    <ol className={className ? `${styles.steps} ${className}` : styles.steps}>
      {steps.map((step) => (
        <li key={step.title}>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          {step.after}
        </li>
      ))}
    </ol>
  )
}

export { Tutorial }
