import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Disc3,
  ExternalLink,
  ListMusic,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { MIXES_LIST, MixItem } from '../data/portfolio';
import { SectionHeader } from './SectionHeader';

type PlayerViewMode = 'deck' | 'embed' | 'tracklist';
type EmbedPlatform = 'soundcloud' | 'mixcloud';

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildWaveform(seed: number, count = 56): number[] {
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    const wave =
      Math.abs(Math.sin(i * 0.37 + seed * 1.9) * 0.56 + Math.cos(i * 0.83 + seed * 0.7) * 0.44);
    bars.push(Math.max(16, Math.round(wave * 100)));
  }
  return bars;
}

interface MixArtworkProps {
  src: string;
  alt: string;
  num: string;
  title: string;
  isPlaceholder: boolean;
  isPlaying?: boolean;
  compact?: boolean;
}

const MixArtwork: React.FC<MixArtworkProps> = ({
  src,
  alt,
  num,
  title,
  isPlaceholder,
  isPlaying = false,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  return (
    <div className={`mix-art-frame ${compact ? 'is-compact' : ''} ${isPlaying ? 'is-playing' : ''}`}>
      {!imgFailed ? (
        <img
          src={src}
          alt={alt}
          className="mix-art-img"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="mix-art-fallback" aria-label={alt}>
          <Disc3 size={compact ? 28 : 42} strokeWidth={1.25} aria-hidden="true" />
          <span className="mix-art-fallback-num">{num}</span>
          <span className="mix-art-fallback-title">{title}</span>
        </div>
      )}

      <div className="mix-art-scrim" aria-hidden="true" />
      <div className="mix-art-corner">
        <span className="mix-art-index">{num}</span>
        {isPlaceholder && <span className="mix-art-stamp">PLACEHOLDER ARTWORK</span>}
      </div>
    </div>
  );
};

export const MixesSection: React.FC = () => {
  const [activeMixId, setActiveMixId] = useState<string>(MIXES_LIST[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(312);
  const [viewMode, setViewMode] = useState<PlayerViewMode>('deck');
  const [embedPlatform, setEmbedPlatform] = useState<EmbedPlatform>(MIXES_LIST[0].embedProvider);
  const [externalNotice, setExternalNotice] = useState<string | null>(null);
  const [isDraggingWave, setIsDraggingWave] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const waveRef = useRef<HTMLDivElement | null>(null);

  const activeIdx = Math.max(
    0,
    MIXES_LIST.findIndex((m) => m.id === activeMixId)
  );
  const activeMix: MixItem = MIXES_LIST[activeIdx] || MIXES_LIST[0];

  // Keep embed platform synced when selecting another mix
  useEffect(() => {
    setEmbedPlatform(activeMix.embedProvider);
  }, [activeMix.id, activeMix.embedProvider]);

  // Real audio binding when an audioUrl is supplied; otherwise silent timeline preview
  useEffect(() => {
    const audio = audioRef.current;
    if (!activeMix.audioUrl || !audio) {
      if (!isPlaying) return;
      const timer = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= activeMix.durationSec) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
      return () => window.clearInterval(timer);
    }

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, activeMix.audioUrl, activeMix.durationSec]);

  const seekToSeconds = useCallback(
    (nextSec: number) => {
      const clamped = Math.min(activeMix.durationSec, Math.max(0, Math.round(nextSec)));
      setElapsed(clamped);
      if (activeMix.audioUrl && audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
    },
    [activeMix.audioUrl, activeMix.durationSec]
  );

  const selectMix = (mix: MixItem, autoPlay = true) => {
    setExternalNotice(null);
    if (mix.id === activeMix.id) {
      setIsPlaying((prev) => !prev);
      return;
    }
    setActiveMixId(mix.id);
    setElapsed(0);
    setIsPlaying(autoPlay);
  };

  const stepMix = (dir: -1 | 1) => {
    const nextIndex = (activeIdx + dir + MIXES_LIST.length) % MIXES_LIST.length;
    selectMix(MIXES_LIST[nextIndex], isPlaying);
  };

  const handleExternalClick = (mix: MixItem, platform: EmbedPlatform) => {
    const targetUrl = platform === 'soundcloud' ? mix.soundcloudUrl : mix.mixcloudUrl;
    if (targetUrl) {
      return; // handled natively by <a>
    }
    setActiveMixId(mix.id);
    setEmbedPlatform(platform);
    setViewMode('embed');
    setExternalNotice(
      `Placeholder ${platform === 'soundcloud' ? 'SoundCloud' : 'Mixcloud'} link for ${mix.title} — attach URL in portfolio data when live.`
    );
  };

  const seekFromClientX = useCallback(
    (clientX: number, rect: DOMRect) => {
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      seekToSeconds(ratio * activeMix.durationSec);
    },
    [activeMix.durationSec, seekToSeconds]
  );

  useEffect(() => {
    if (!isDraggingWave) return;
    const onMove = (e: PointerEvent) => {
      if (!waveRef.current) return;
      seekFromClientX(e.clientX, waveRef.current.getBoundingClientRect());
    };
    const onUp = () => setIsDraggingWave(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDraggingWave, seekFromClientX]);

  const bars = buildWaveform(activeIdx + 1);
  const progress = activeMix.durationSec > 0 ? Math.min(1, Math.max(0, elapsed / activeMix.durationSec)) : 0;
  const progressPct = Math.round(progress * 100);

  return (
    <section id="mixes" className="port-section mixes-section" aria-label="Mixes and recordings">
      <div className="port-wrap">
        <SectionHeader
          indexLabel="02 — MIXES"
          title="Selected sets, live room captures, and studio recordings."
          subtitle="Editorial listening deck and archive — placeholder mix sleeves and timeline previews until hosted streams are supplied."
          dark
        />

        {activeMix.audioUrl && (
          <audio
            ref={audioRef}
            src={activeMix.audioUrl}
            preload="metadata"
            onTimeUpdate={(e) => setElapsed(Math.floor(e.currentTarget.currentTime))}
            onEnded={() => setIsPlaying(false)}
          />
        )}

        {/* Active Custom Audio Player Console */}
        <div className="mix-console" aria-label="Active mix player">
          <div className="mix-console-grid">
            {/* Artwork Column */}
            <div className="mix-console-art">
              <MixArtwork
                src={activeMix.artworkSrc}
                alt={activeMix.artworkAlt}
                num={activeMix.num}
                title={activeMix.title}
                isPlaceholder={activeMix.placeholder}
                isPlaying={isPlaying}
              />
            </div>

            {/* Transport & Readout Column */}
            <div className="mix-console-body">
              <div className="mix-console-top">
                <div className="mix-status-row">
                  <span className={`mix-status-sq ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true" />
                  <span className="mix-status-label">
                    ACTIVE TRACK {activeMix.num} / {String(MIXES_LIST.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="mix-meta-sep">·</span>
                  <span className="mix-status-state">
                    {isPlaying ? 'PREVIEW PLAYING' : 'STANDBY'}
                  </span>
                  {activeMix.placeholder && (
                    <>
                      <span aria-hidden="true" className="mix-meta-sep">·</span>
                      <span className="mix-placeholder-tag">PLACEHOLDER MIX</span>
                    </>
                  )}
                </div>

                <h3 className="mix-console-title">{activeMix.title}</h3>

                <div className="mix-console-meta">
                  <span>{activeMix.genre}</span>
                  <span aria-hidden="true" className="mix-meta-sep">·</span>
                  <span>{activeMix.releaseDate}</span>
                  <span aria-hidden="true" className="mix-meta-sep">·</span>
                  <span>{activeMix.bpm}</span>
                  <span aria-hidden="true" className="mix-meta-sep">·</span>
                  <span>{activeMix.format}</span>
                </div>
              </div>

              {/* Transport & Timecode Bar */}
              <div className="mix-transport-row">
                <div className="mix-transport-btns">
                  <button
                    type="button"
                    className="mix-icon-btn"
                    onClick={() => stepMix(-1)}
                    aria-label="Previous mix"
                    title="Previous mix"
                  >
                    <SkipBack size={16} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="mix-play-btn"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? `Pause ${activeMix.title}` : `Play ${activeMix.title}`}
                  >
                    {isPlaying ? (
                      <Pause size={15} aria-hidden="true" />
                    ) : (
                      <Play size={15} aria-hidden="true" />
                    )}
                    <span>{isPlaying ? 'PAUSE' : 'PLAY MIX'}</span>
                  </button>

                  <button
                    type="button"
                    className="mix-icon-btn"
                    onClick={() => stepMix(1)}
                    aria-label="Next mix"
                    title="Next mix"
                  >
                    <SkipForward size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="mix-timecode" aria-label="Playback time">
                  <span className="mix-time-cur">{formatTime(elapsed)}</span>
                  <span className="mix-time-sep" aria-hidden="true">/</span>
                  <span className="mix-time-tot">{activeMix.duration}</span>
                </div>
              </div>

              {/* Progress Rail + Scrubbable Waveform */}
              <div className="mix-scrubber-wrap">
                <div
                  className="mix-progress-rail"
                  role="presentation"
                  onClick={(e) => seekFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())}
                >
                  <div className="mix-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>

                <div
                  ref={waveRef}
                  className="mix-wave"
                  role="slider"
                  tabIndex={0}
                  aria-label={`Seek position for ${activeMix.title}`}
                  aria-valuemin={0}
                  aria-valuemax={activeMix.durationSec}
                  aria-valuenow={elapsed}
                  aria-valuetext={`${formatTime(elapsed)} of ${activeMix.duration}`}
                  onPointerDown={(e) => {
                    setIsDraggingWave(true);
                    seekFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      seekToSeconds(elapsed + 15);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      seekToSeconds(elapsed - 15);
                    } else if (e.key === 'PageUp') {
                      e.preventDefault();
                      seekToSeconds(elapsed + 60);
                    } else if (e.key === 'PageDown') {
                      e.preventDefault();
                      seekToSeconds(elapsed - 60);
                    } else if (e.key === 'Home') {
                      e.preventDefault();
                      seekToSeconds(0);
                    } else if (e.key === 'End') {
                      e.preventDefault();
                      seekToSeconds(activeMix.durationSec);
                    }
                  }}
                >
                  {bars.map((h, i) => {
                    const barPct = (i + 1) / bars.length;
                    const filled = barPct <= progress;
                    return (
                      <span
                        key={i}
                        className={`mix-bar ${filled ? 'is-filled' : ''}`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>

                <div className="mix-scrubber-foot">
                  <span>
                    {activeMix.audioUrl
                      ? 'Direct audio stream loaded'
                      : 'Interactive preview timeline — no audio file attached'}
                  </span>
                  <span className="mix-pct-readout">{progressPct}%</span>
                </div>
              </div>

              {/* Mode Switcher & External Listening Links */}
              <div className="mix-toolbar">
                <div className="mix-mode-tabs" role="tablist" aria-label="Player panel view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'deck'}
                    className={`mix-tab-btn ${viewMode === 'deck' ? 'is-active' : ''}`}
                    onClick={() => setViewMode('deck')}
                  >
                    <Sliders size={13} aria-hidden="true" />
                    <span>NOTES</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'tracklist'}
                    className={`mix-tab-btn ${viewMode === 'tracklist' ? 'is-active' : ''}`}
                    onClick={() => setViewMode('tracklist')}
                  >
                    <ListMusic size={13} aria-hidden="true" />
                    <span>TRACKLIST</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'embed'}
                    className={`mix-tab-btn ${viewMode === 'embed' ? 'is-active' : ''}`}
                    onClick={() => setViewMode('embed')}
                  >
                    <Radio size={13} aria-hidden="true" />
                    <span>EMBED PLAYER</span>
                  </button>
                </div>

                <div className="mix-external-links">
                  {activeMix.soundcloudUrl ? (
                    <a
                      href={activeMix.soundcloudUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mix-ext-link"
                    >
                      <span>SOUNDCLOUD</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="mix-ext-link"
                      onClick={() => handleExternalClick(activeMix, 'soundcloud')}
                    >
                      <span>SOUNDCLOUD</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </button>
                  )}

                  {activeMix.mixcloudUrl ? (
                    <a
                      href={activeMix.mixcloudUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mix-ext-link"
                    >
                      <span>MIXCLOUD</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="mix-ext-link"
                      onClick={() => handleExternalClick(activeMix, 'mixcloud')}
                    >
                      <span>MIXCLOUD</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Sub-Panel: Editorial Notes / Cue Tracklist / SoundCloud & Mixcloud Embed Bay */}
              <div className="mix-subpanel">
                {viewMode === 'deck' && (
                  <div className="mix-notes-panel">
                    <div className="mix-subpanel-kicker">{activeMix.series}</div>
                    <p className="mix-deck-note">{activeMix.note}</p>
                  </div>
                )}

                {viewMode === 'tracklist' && (
                  <div className="mix-cue-panel">
                    <div className="mix-subpanel-kicker">
                      PLACEHOLDER TRACKLIST · SELECT CUE TO SCRUB TIMELINE
                    </div>
                    <ul className="mix-cue-list">
                      {activeMix.tracklist.map((cue) => {
                        const isCueActive = elapsed >= cue.timeSec;
                        return (
                          <li key={cue.time} className={`mix-cue-item ${isCueActive ? 'is-passed' : ''}`}>
                            <button
                              type="button"
                              className="mix-cue-btn"
                              onClick={() => seekToSeconds(cue.timeSec)}
                            >
                              <span className="mix-cue-time">{cue.time}</span>
                              <span className="mix-cue-info">
                                {cue.artist} — {cue.title}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {viewMode === 'embed' && (
                  <div className="mix-embed-panel">
                    <div className="mix-embed-header">
                      <div className="mix-subpanel-kicker">
                        EXTERNAL STREAM EMBED BAY · {embedPlatform.toUpperCase()}
                      </div>
                      <div className="mix-embed-switch" role="group" aria-label="Embed provider">
                        <button
                          type="button"
                          className={`mix-embed-prov-btn ${embedPlatform === 'soundcloud' ? 'is-active' : ''}`}
                          onClick={() => {
                            setEmbedPlatform('soundcloud');
                            setExternalNotice(null);
                          }}
                        >
                          SOUNDCLOUD
                        </button>
                        <button
                          type="button"
                          className={`mix-embed-prov-btn ${embedPlatform === 'mixcloud' ? 'is-active' : ''}`}
                          onClick={() => {
                            setEmbedPlatform('mixcloud');
                            setExternalNotice(null);
                          }}
                        >
                          MIXCLOUD
                        </button>
                      </div>
                    </div>

                    {activeMix.embedUrl && activeMix.embedProvider === embedPlatform ? (
                      <div className="mix-embed-frame-wrap">
                        <iframe
                          title={`${activeMix.title} on ${embedPlatform}`}
                          src={activeMix.embedUrl}
                          width="100%"
                          height={embedPlatform === 'soundcloud' ? 166 : 120}
                          allow="autoplay"
                          loading="lazy"
                          className="mix-embed-iframe"
                        />
                      </div>
                    ) : (
                      <div className="mix-embed-placeholder">
                        <p className="mix-embed-ph-title">
                          {embedPlatform === 'soundcloud'
                            ? 'SoundCloud Widget Embed Ready'
                            : 'Mixcloud Widget Embed Ready'}
                        </p>
                        <p className="mix-embed-ph-copy">
                          {externalNotice ||
                            `No ${embedPlatform === 'soundcloud' ? 'SoundCloud' : 'Mixcloud'} stream URL is attached to ${activeMix.title} yet. Assign embedUrl and ${embedPlatform}Url in the mix catalog to mount the live widget here.`}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Editorial Mix Showcase Grid */}
        <div className="mix-grid-header">
          <span className="mix-grid-label">ARCHIVE CATALOG · 04 RECORDINGS</span>
          <span className="mix-grid-hint">Select any recording to cue the player</span>
        </div>

        <div className="mix-showcase-grid" role="list">
          {MIXES_LIST.map((mix) => {
            const isCurrent = mix.id === activeMix.id;
            const isCardPlaying = isCurrent && isPlaying;

            return (
              <article
                key={mix.id}
                role="listitem"
                className={`mix-card ${isCurrent ? 'is-active' : ''}`}
              >
                <div className="mix-card-top">
                  <div className="mix-card-art">
                    <MixArtwork
                      src={mix.artworkSrc}
                      alt={mix.artworkAlt}
                      num={mix.num}
                      title={mix.title}
                      isPlaceholder={mix.placeholder}
                      isPlaying={isCardPlaying}
                      compact
                    />
                  </div>

                  <div className="mix-card-info">
                    <div className="mix-card-status">
                      <span className="mix-card-num">MIX {mix.num}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true" className="mix-meta-sep">·</span>
                          <span className="mix-card-active-label">
                            {isCardPlaying ? 'PLAYING NOW' : 'ACTIVE IN DECK'}
                          </span>
                        </>
                      )}
                    </div>

                    <h4 className="mix-card-title">{mix.title}</h4>

                    <div className="mix-card-meta">
                      <span>{mix.genre}</span>
                      <span aria-hidden="true" className="mix-meta-sep">·</span>
                      <span>{mix.duration}</span>
                      <span aria-hidden="true" className="mix-meta-sep">·</span>
                      <span>{mix.releaseDate}</span>
                    </div>

                    <div className="mix-card-submeta">
                      <span>{mix.bpm}</span>
                      <span aria-hidden="true" className="mix-meta-sep">·</span>
                      <span>{mix.format}</span>
                      {mix.placeholder && (
                        <>
                          <span aria-hidden="true" className="mix-meta-sep">·</span>
                          <span>PLACEHOLDER</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mix-card-note">{mix.note}</p>

                <div className="mix-card-actions">
                  <button
                    type="button"
                    className={`mix-card-play ${isCardPlaying ? 'is-playing' : ''}`}
                    onClick={() => selectMix(mix, true)}
                    aria-label={
                      isCardPlaying ? `Pause ${mix.title}` : `Load and play ${mix.title}`
                    }
                  >
                    {isCardPlaying ? (
                      <Pause size={14} aria-hidden="true" />
                    ) : (
                      <Play size={14} aria-hidden="true" />
                    )}
                    <span>{isCardPlaying ? 'PAUSE' : isCurrent ? 'RESUME' : 'PLAY MIX'}</span>
                  </button>

                  <div className="mix-card-links">
                    {mix.soundcloudUrl ? (
                      <a
                        href={mix.soundcloudUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mix-card-ext"
                        aria-label={`Listen to ${mix.title} on SoundCloud`}
                      >
                        <span>SC</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="mix-card-ext"
                        onClick={() => handleExternalClick(mix, 'soundcloud')}
                        aria-label={`SoundCloud placeholder link for ${mix.title}`}
                      >
                        <span>SC</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </button>
                    )}

                    {mix.mixcloudUrl ? (
                      <a
                        href={mix.mixcloudUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mix-card-ext"
                        aria-label={`Listen to ${mix.title} on Mixcloud`}
                      >
                        <span>MC</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="mix-card-ext"
                        onClick={() => handleExternalClick(mix, 'mixcloud')}
                        aria-label={`Mixcloud placeholder link for ${mix.title}`}
                      >
                        <span>MC</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Live hairline progress bar along bottom edge of active card */}
                <div className="mix-card-progress" aria-hidden="true">
                  <div
                    className="mix-card-progress-fill"
                    style={{ width: isCurrent ? `${progressPct}%` : '0%' }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
