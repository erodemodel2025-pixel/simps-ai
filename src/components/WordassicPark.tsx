import React, { useMemo, useState } from 'react';
import {
  Compass,
  MapPin,
  Palette,
  Shuffle,
  Sparkles,
  Trees,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  LINGUISTIC_ODDITIES,
  WORD_MOOD_BOARDS,
  WORDASSIC_CATEGORIES,
  WORDASSIC_WORDS,
  WORDASSIC_ZONES,
  type WordassicCategory,
  type WordassicEntry,
  type WordassicZoneId,
} from '../data/wordassicData';
import { isSpeechSupported, speakText } from '../lib/speech';
import { ParkEntranceSignSVG, ZoneIllustrationSVG } from './WordassicIllustrations';

interface WordassicParkProps {
  onExploreWord: (word: string) => void;
}

type ParkMode = 'discover' | 'map' | 'oddities' | 'moods';

export const WordassicPark: React.FC<WordassicParkProps> = ({ onExploreWord }) => {
  const [mode, setMode] = useState<ParkMode>('discover');
  const [selectedCategory, setSelectedCategory] = useState<WordassicCategory>('Random');
  const [selectedZone, setSelectedZone] = useState<WordassicZoneId | 'all'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exploredCount, setExploredCount] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);

  const pool = useMemo(() => {
    let items = WORDASSIC_WORDS;
    if (selectedZone !== 'all') {
      items = items.filter((w) => w.zone === selectedZone);
    } else if (selectedCategory !== 'Random') {
      const catFiltered = items.filter((w) => w.category === selectedCategory);
      if (catFiltered.length > 0) items = catFiltered;
    }
    return items.length > 0 ? items : WORDASSIC_WORDS;
  }, [selectedCategory, selectedZone]);

  const currentEntry: WordassicEntry = pool[currentIndex % pool.length] || WORDASSIC_WORDS[0];
  const currentZoneMeta = WORDASSIC_ZONES.find((z) => z.id === currentEntry.zone);

  const triggerSpin = (nextIdxFn: (len: number) => number) => {
    setIsSpinning(true);
    window.setTimeout(() => {
      setCurrentIndex(nextIdxFn(pool.length));
      setExploredCount((c) => c + 1);
      setIsSpinning(false);
    }, 160);
  };

  const handleNextDiscovery = () => {
    triggerSpin((len) => (currentIndex + 1) % len);
  };

  const handleSurpriseMe = () => {
    setSelectedZone('all');
    setSelectedCategory('Random');
    triggerSpin(() => Math.floor(Math.random() * WORDASSIC_WORDS.length));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Educational Botanical Park Entrance Header */}
      <section className="rounded-3xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-gradient-to-b from-[#E5F1E5] to-[#F4EFE2] dark:from-[#0F2418] dark:to-[#0B1710] p-6 sm:p-8 text-[#143624] dark:text-emerald-50">
        <div className="grid gap-6 md:grid-cols-12 items-center">
          <div className="md:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#143624] dark:bg-emerald-900 px-3 py-1 text-xs font-semibold text-[#FDE68A]">
              <Trees className="h-3.5 w-3.5" />
              <span>Curiosity Trail · {exploredCount} specimens viewed · 10 Zones</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#143624] dark:text-emerald-50">
              Discovery Curations &amp; Moods
            </h1>
            <p className="text-sm text-[#2D5A3D] dark:text-emerald-200/80 leading-relaxed">
              An illustrated sanctuary of rare English words, linguistic oddities, word origins,
              and bilingual mood collections across 10 curated habitats.
            </p>
          </div>
          <div className="md:col-span-6 flex justify-center">
            <ParkEntranceSignSVG className="w-full max-w-sm h-auto" />
          </div>
        </div>

        {/* Educational Mode Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[#C5D8C1] dark:border-emerald-900/70 pt-4">
          {(
            [
              { id: 'discover', label: 'Random Discovery', icon: Shuffle },
              { id: 'map', label: '10 Habitat Zones', icon: MapPin },
              { id: 'oddities', label: 'Linguistic Oddities', icon: Zap },
              { id: 'moods', label: 'Word Mood Boards', icon: Palette },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#143624] dark:bg-emerald-600 text-[#FAF8F4] dark:text-white'
                    : 'border border-[#C5D8C1] dark:border-emerald-900/70 bg-white/80 dark:bg-emerald-950/60 text-[#143624] dark:text-emerald-100 hover:bg-white dark:hover:bg-emerald-900/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MODE 1: RANDOM DISCOVERY */}
      {mode === 'discover' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white/90 dark:bg-[#101F17] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#143624] dark:text-emerald-100">
                Discovery Category {selectedZone !== 'all' && `· Zone: ${currentZoneMeta?.name}`}
              </span>
              {selectedZone !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZone('all');
                    setCurrentIndex(0);
                  }}
                  className="font-semibold text-[#2D5A3D] dark:text-emerald-300 hover:underline"
                >
                  Show all 10 habitats
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WORDASSIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedZone('all');
                    setSelectedCategory(cat);
                    setCurrentIndex(0);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedCategory === cat && selectedZone === 'all'
                      ? 'bg-[#2D5A3D] dark:bg-emerald-600 text-white'
                      : 'border border-[#D8E5D4] dark:border-emerald-900 bg-[#F4EFE2]/60 dark:bg-emerald-950/50 text-[#143624] dark:text-emerald-200 hover:border-[#2D5A3D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          <article
            className={`rounded-3xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-6 sm:p-8 space-y-6 transition-opacity duration-150 ${
              isSpinning ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <ZoneIllustrationSVG zone={currentEntry.zone} className="h-14 w-14 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#2D5A3D] dark:text-emerald-300">
                    {currentEntry.category} · {currentEntry.partOfSpeech} · {currentEntry.phonetic} ·{' '}
                    {currentEntry.difficulty}
                  </p>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#143624] dark:text-white">
                    {currentEntry.word}
                  </h2>
                  {currentZoneMeta && (
                    <p className="mt-0.5 text-xs text-[#6B4C35] dark:text-amber-300/80 font-medium">
                      Zone: {currentZoneMeta.name} ({currentZoneMeta.tamilTag})
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakText(currentEntry.word, { rate: 'normal' })}
                disabled={!isSpeechSupported()}
                aria-label={`Pronounce ${currentEntry.word}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5D8C1] dark:border-emerald-800 bg-[#F4EFE2] dark:bg-emerald-950/70 px-3.5 py-2 text-xs font-semibold text-[#143624] dark:text-emerald-100 hover:border-[#2D5A3D] self-start disabled:opacity-50"
              >
                <Volume2 className="h-4 w-4 text-[#2D5A3D] dark:text-emerald-400" />
                <span>Hear</span>
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#D8E5D4] dark:border-emerald-900 bg-[#F4EFE2]/70 dark:bg-emerald-950/40 p-4">
                <p className="text-xs font-bold text-[#2D5A3D] dark:text-emerald-300">English Meaning</p>
                <p className="mt-1.5 text-base font-medium text-[#143624] dark:text-emerald-50">
                  {currentEntry.definition}
                </p>
              </div>
              <div className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-800 bg-[#ECFDF5] dark:bg-emerald-900/30 p-4">
                <p className="text-xs font-bold text-[#143624] dark:text-emerald-300">தமிழ் பொருள்</p>
                <p className="mt-1.5 text-base font-semibold text-[#143624] dark:text-emerald-50">
                  {currentEntry.tamilMeaning}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5DCCB] dark:border-emerald-900/60 bg-[#FAF6EC] dark:bg-emerald-950/30 p-4 space-y-2 text-sm">
              <p className="text-[#143624] dark:text-emerald-100">
                <strong className="text-[#6B4C35] dark:text-amber-300">Example: </strong>
                &ldquo;{currentEntry.example}&rdquo;
              </p>
              <p className="text-xs text-[#6B4C35] dark:text-amber-200/80">
                <strong>Word Fossil Fact: </strong>
                {currentEntry.wordFact}
              </p>
            </div>

            {currentEntry.related.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#6B4C35] dark:text-amber-300">Trail Links:</span>
                {currentEntry.related.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => onExploreWord(rel)}
                    className="rounded-lg border border-[#D8E5D4] dark:border-emerald-800 bg-[#F4EFE2] dark:bg-emerald-950/50 px-2.5 py-1 font-semibold text-[#143624] dark:text-emerald-100 hover:border-[#2D5A3D]"
                  >
                    {rel}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 border-t border-[#E5DCCB] dark:border-emerald-900/60 pt-4">
              <button
                type="button"
                onClick={handleNextDiscovery}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#143624] dark:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E4D33]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" />
                <span>Next Specimen</span>
              </button>
              <button
                type="button"
                onClick={() => onExploreWord(currentEntry.word)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2D5A3D] dark:border-emerald-700 bg-white dark:bg-emerald-950/50 px-4 py-2.5 text-xs font-semibold text-[#143624] dark:text-emerald-100 hover:bg-[#ECFDF5]"
              >
                <Compass className="h-3.5 w-3.5 text-[#2D5A3D] dark:text-emerald-400" />
                <span>Open Full Dossier</span>
              </button>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B45309]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Random Word</span>
              </button>
            </div>
          </article>
        </div>
      )}

      {/* MODE 2: INTERACTIVE PARK MAP + 10 HABITAT ZONES */}
      {mode === 'map' && (
        <section className="rounded-3xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#143624] dark:text-white">
              10 Thematic Word Habitats
            </h2>
            <span className="text-xs text-[#2D5A3D] dark:text-emerald-300 font-medium">
              Click any habitat pin to browse its curated words
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#C5D8C1] dark:border-emerald-900 bg-[#E8F3E6] dark:bg-[#0D1E14]">
            <svg
              viewBox="0 0 660 400"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive illustrated map of 10 SIMPS AI word discovery habitats"
            >
              <path
                d="M40 315 Q180 285 280 330 T620 305"
                fill="none"
                stroke="#7DD3FC"
                strokeWidth="20"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M115 110 Q255 95 405 105 T540 125 Q465 225 300 210 T140 220 Q185 325 350 320 T515 325"
                fill="none"
                stroke="#D6C4A5"
                strokeWidth="6"
                strokeDasharray="8 6"
                strokeLinecap="round"
              />
              <path d="M360 72 L405 24 L452 72 Z" fill="#A16207" opacity="0.25" />
              <path d="M420 72 L462 32 L505 72 Z" fill="#92400E" opacity="0.2" />

              {WORDASSIC_ZONES.map((zone) => {
                const isActive = selectedZone === zone.id;
                return (
                  <g
                    key={zone.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedZone(zone.id);
                      setCurrentIndex(0);
                      setMode('discover');
                    }}
                  >
                    <circle
                      cx={zone.mapX}
                      cy={zone.mapY}
                      r={isActive ? 22 : 17}
                      fill={zone.color}
                      stroke="#FAF8F4"
                      strokeWidth="3"
                    />
                    <circle cx={zone.mapX} cy={zone.mapY} r="5" fill="#FDE68A" />
                    <rect
                      x={zone.mapX - 58}
                      y={zone.mapY + 21}
                      width="116"
                      height="20"
                      rx="6"
                      fill="#FFFFFF"
                      fillOpacity="0.92"
                      stroke="#C5D8C1"
                    />
                    <text
                      x={zone.mapX}
                      y={zone.mapY + 34}
                      textAnchor="middle"
                      fill="#143624"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      {zone.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {WORDASSIC_ZONES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setSelectedZone(zone.id);
                  setCurrentIndex(0);
                  setMode('discover');
                }}
                className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900 bg-[#F4EFE2]/55 dark:bg-emerald-950/40 p-3 text-left hover:border-[#143624] dark:hover:border-emerald-400 hover:bg-white dark:hover:bg-emerald-900/40 transition-colors space-y-2"
              >
                <ZoneIllustrationSVG zone={zone.id} className="h-10 w-10" />
                <div>
                  <p className="font-display text-sm font-bold text-[#143624] dark:text-white">{zone.name}</p>
                  <p className="text-[11px] font-medium text-[#2D5A3D] dark:text-emerald-300">{zone.tamilTag}</p>
                  <p className="text-[11px] text-[#6B4C35] dark:text-slate-400 mt-0.5 line-clamp-2">
                    {zone.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* MODE 3: LINGUISTIC ODDITIES */}
      {mode === 'oddities' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-6">
            <h2 className="font-display text-2xl font-extrabold text-[#143624] dark:text-white">
              Linguistic Oddities &amp; Strange English Curiosities
            </h2>
            <p className="mt-1 text-xs text-[#2D5A3D] dark:text-emerald-300">
              Explore longest dictionary words, vowel-less music words, mind-bending garden-path sentences, silent letters, and historical quirks.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {LINGUISTIC_ODDITIES.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-md bg-[#E5F1E5] dark:bg-emerald-900/50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#143624] dark:text-emerald-300">
                    {item.category}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#143624] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="rounded-xl border border-[#E5DCCB] dark:border-emerald-900 bg-[#FAF6EC] dark:bg-emerald-950/40 px-3 py-2 font-mono text-xs sm:text-sm font-bold text-[#143624] dark:text-amber-200 break-all">
                    {item.specimen}
                  </p>
                  {item.phonetic && (
                    <p className="font-mono text-[11px] text-[#6B4C35] dark:text-slate-400 break-all">
                      {item.phonetic}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-[#143624]/90 dark:text-slate-200 leading-relaxed">
                    {item.explanation}
                  </p>
                  <p className="text-xs font-medium text-[#2D5A3D] dark:text-emerald-300">
                    {item.tamilNote}
                  </p>
                </div>

                {item.exploreTarget && (
                  <button
                    type="button"
                    onClick={() => onExploreWord(item.exploreTarget!)}
                    className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#2D5A3D] dark:border-emerald-700 px-3 py-1.5 text-xs font-semibold text-[#143624] dark:text-emerald-200 hover:bg-[#E5F1E5] dark:hover:bg-emerald-900/40"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Inspect in Explorer</span>
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* MODE 4: WORD MOOD BOARDS */}
      {mode === 'moods' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-6">
            <h2 className="font-display text-2xl font-extrabold text-[#143624] dark:text-white">
              Word Mood Boards
            </h2>
            <p className="mt-1 text-xs text-[#2D5A3D] dark:text-emerald-300">
              Curated emotional and thematic palettes. Click any word to open its full verified dossier.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WORD_MOOD_BOARDS.map((board) => (
              <div
                key={board.id}
                className="rounded-2xl border border-[#C5D8C1] dark:border-emerald-900/60 bg-white dark:bg-[#101F17] p-5 space-y-3"
              >
                <div className="border-b border-[#E5DCCB] dark:border-emerald-900/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: board.accent }}
                    />
                    <h3 className="font-display text-lg font-bold text-[#143624] dark:text-white">
                      {board.title}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-[#2D5A3D] dark:text-emerald-300">
                    {board.tamilTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#6B4C35] dark:text-slate-400">{board.tagline}</p>
                </div>

                <div className="space-y-2">
                  {board.words.map((w) => (
                    <button
                      key={w.word}
                      type="button"
                      onClick={() => onExploreWord(w.word)}
                      className="w-full rounded-xl border border-[#E5DCCB] dark:border-emerald-900/60 bg-[#FAF6EC]/70 dark:bg-emerald-950/30 p-3 text-left hover:border-[#2D5A3D] dark:hover:border-emerald-500 transition-colors"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#143624] dark:text-white">
                          {w.word}
                        </span>
                        <span className="text-[11px] font-medium text-[#2D5A3D] dark:text-emerald-300">
                          {w.tamil}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6B4C35] dark:text-slate-300">{w.meaning}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
