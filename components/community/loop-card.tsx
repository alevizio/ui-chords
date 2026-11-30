"use client"

import { Toggle } from "@ui-sdk/react/toggle"
import { useEffect, useRef, useState } from "react"
import { PlayIcon } from "../instrument/icons"
import styles from "./community.module.css"
import { keyName, loopFiles, progression, type CommunityLoop } from "./loops"

let playingNow: HTMLAudioElement | null = null

function LoopCard({ loop, className }: { loop: CommunityLoop; className?: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [bar, setBar] = useState<number | null>(null)
  const { tempo, bars } = loop.settings
  const chords = progression(loop)
  const files = loopFiles(loop)

  useEffect(() => {
    const element = audio.current
    return () => {
      element?.pause()
      if (playingNow === element) playingNow = null
    }
  }, [])

  const toggle = (on: boolean) => {
    const element = audio.current
    if (!element) return
    if (!on) return element.pause()
    if (playingNow && playingNow !== element) playingNow.pause()
    playingNow = element
    element.play().catch(() => setPlaying(false))
  }

  const onTime = () => {
    const seconds = audio.current?.currentTime ?? 0
    setBar(Math.floor(seconds / ((4 * 60) / tempo)) % bars)
  }

  const onStop = () => {
    setPlaying(false)
    setBar(null)
  }

  return (
    <article className={className ? `${styles.card} ${className}` : styles.card}>
      <div className={styles.lcd}>
        <p className={styles.lcdRow}>
          <span>{keyName(loop.settings).toUpperCase()}</span>
          <span>{tempo} BPM</span>
        </p>
        <h2 className={styles.lcdTitle}>{loop.title}</h2>
        {chords.length > 0 && (
          <p className={styles.lcdLine}>
            <span className="sr-only">Chords: </span>
            {chords.map((chord) => chord.symbol).join(" · ")}
          </p>
        )}
        <p className={styles.lcdRow}>
          <span>{bar === null ? `${bars} BARS` : `BAR ${bar + 1}/${bars}`}</span>
          <span className={styles.bars} aria-hidden="true">
            {Array.from({ length: bars }, (_, index) => (
              <i key={index} data-on={bar === index ? "" : undefined} />
            ))}
          </span>
        </p>
      </div>
      <div className={styles.cardBody}>
        <Toggle
          className={`${styles.key} ${styles.playKey}`}
          aria-label={`Play ${loop.title}`}
          pressed={playing}
          onPressedChange={toggle}
        >
          <PlayIcon playing={playing} />
        </Toggle>
        <div className={styles.cardText}>
          <p>{loop.about}</p>
          <p className={styles.cardMeta}>
            by{" "}
            <a href={`https://github.com/${loop.by}`} target="_blank" rel="noopener">
              {loop.by}
            </a>
            <span aria-hidden="true"> · </span>
            <a href={files.mp3} download>
              MP3
            </a>
            <span aria-hidden="true"> · </span>
            <a href={files.json} download>
              JSON
            </a>
          </p>
        </div>
      </div>
      <audio
        ref={audio}
        src={files.mp3}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={onStop}
        onEnded={onStop}
        onTimeUpdate={onTime}
      />
    </article>
  )
}

export { LoopCard }
