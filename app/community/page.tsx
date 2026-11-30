import type { Metadata } from "next"
import Link from "next/link"
import styles from "@/components/community/community.module.css"
import { HowToAdd } from "@/components/community/how-to-add"
import { LoopCard } from "@/components/community/loop-card"
import { readLoops } from "@/components/community/read-loops"
import { Tutorial } from "@/components/community/tutorial"
import { ArrowLeftIcon } from "@/components/instrument/icons"
import { SITE } from "@/lib/site"

const description = "Loops people made on ui-chords, and how to make your own."

export const metadata: Metadata = {
  title: `Community loops · ${SITE.name}`,
  description,
  alternates: { canonical: "/community" },
  openGraph: { url: "/community", title: `Community loops · ${SITE.name}`, description },
}

export default function Community() {
  const loops = readLoops()
  const example = loops.find((loop) => loop.title === "Sobremesa") ?? loops[0]
  return (
    <main className={styles.page}>
      <nav className={styles.topBar} aria-label="Community loops">
        <Link href="/" className={`${styles.key} ${styles.barKey}`}>
          <ArrowLeftIcon />
          ui-chords
        </Link>
        {example && (
          <HowToAdd className={styles.barKey}>
            <Tutorial example={example} />
          </HowToAdd>
        )}
      </nav>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="ui-chords, back to the instrument">
          ui<span>·</span>chords
        </Link>
        <h1 className={styles.title}>Community loops</h1>
        <p className={styles.intro}>Loops made on ui-chords. Press play, then make your own.</p>
      </header>
      <div className={styles.loops}>
        {loops.map((loop) => (
          <LoopCard key={loop.audio} loop={loop} />
        ))}
      </div>
    </main>
  )
}
