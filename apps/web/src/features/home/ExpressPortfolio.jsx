"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EXPRESS_PORTFOLIO_CONFIG,
  InkEngine,
  MayankExpressScene,
  STATIONS,
  TrainAudio,
} from "@/motion/scenes/mayankExpress";
import "@/styles/express.css";

function resolveStationUrl(station) {
  const path =
    station && EXPRESS_PORTFOLIO_CONFIG.stationPaths[station.id]
      ? EXPRESS_PORTFOLIO_CONFIG.stationPaths[station.id]
      : "/home";
  const base = (EXPRESS_PORTFOLIO_CONFIG.siteUrl || "").replace(/\/+$/, "");
  return base ? `${base}${path}` : path;
}

function readCssFontFamily(cssVar, fallback) {
  if (typeof document === "undefined") return fallback;
  const probe = document.createElement("span");
  probe.style.fontFamily = `var(${cssVar}), ${fallback}`;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).fontFamily || fallback;
  document.body.removeChild(probe);
  return resolved;
}

export default function ExpressPortfolio() {
  const router = useRouter();
  const canvasRef = useRef(null);
  const dialogRef = useRef(null);
  const sceneRef = useRef(null);
  const audioRef = useRef(null);
  const isPlayingRef = useRef(true);
  const recordingRef = useRef(false);
  const loopStarterRef = useRef(null);

  const [whisperHidden, setWhisperHidden] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");
  const [playLabel, setPlayLabel] = useState("Pause animation");
  const [isRecording, setIsRecording] = useState(false);
  const [dialogIdx, setDialogIdx] = useState(0);
  const [dialogClock, setDialogClock] = useState("12:00");

  const announce = useCallback((msg) => {
    setLiveStatus("");
    requestAnimationFrame(() => setLiveStatus(msg));
  }, []);

  const hideWhisper = useCallback(() => {
    setWhisperHidden(true);
  }, []);

  const navigateToStation = useCallback(
    (station) => {
      const target = resolveStationUrl(station);
      if (/^https?:\/\//.test(target)) {
        if (EXPRESS_PORTFOLIO_CONFIG.openInNewTab) {
          window.open(target, "_blank", "noopener,noreferrer");
        } else {
          window.location.href = target;
        }
        return;
      }
      if (EXPRESS_PORTFOLIO_CONFIG.openInNewTab) {
        window.open(target, "_blank", "noopener,noreferrer");
      } else {
        router.push(target);
      }
    },
    [router]
  );

  const openStationDialog = useCallback((idx) => {
    const scene = sceneRef.current;
    const dialog = dialogRef.current;
    setDialogIdx(idx);
    if (scene) {
      setDialogClock(scene.getClockText());
      scene.pauseDwell = true;
    }
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const togglePlay = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    scene.isPlaying = next;
    setPlayLabel(next ? "Pause animation" : "Play animation");
    scene.render();
    if (next) {
      loopStarterRef.current?.();
      announce("Playing");
    } else {
      announce("Paused");
    }
  }, [announce]);

  const toggleSound = useCallback(() => {
    const audio = audioRef.current;
    const scene = sceneRef.current;
    if (!audio || !scene) return;
    const on = audio.setEnabled(!audio.enabled);
    scene.soundActive = on;
    scene.showToast(on ? "Lo-fi train audio ON" : "Audio muted");
    announce(on ? "Audio enabled" : "Audio muted");
  }, [announce]);

  const toggleFullscreen = useCallback(() => {
    const scene = sceneRef.current;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      scene?.showToast("Fullscreen ON");
    } else {
      document.exitFullscreen?.().catch(() => {});
      scene?.showToast("Fullscreen OFF");
    }
  }, []);

  const saveSnapshot = useCallback(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const audio = audioRef.current;
    if (!scene || !canvas) return;
    scene.render();
    const link = document.createElement("a");
    link.download = `mayank-express-car-${STATIONS[scene.activeStop].id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    audio?.playShutter();
    announce("PNG snapshot saved");
  }, [announce]);

  const recordClip = useCallback(() => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (recordingRef.current || !canvas || !scene) return;
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      announce("Video recording unsupported in this browser");
      return;
    }
    if (!isPlayingRef.current) togglePlay();
    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
    const chunks = [];
    recordingRef.current = true;
    setIsRecording(true);
    scene.showToast("Recording 8s WebM…", 2.0);
    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    rec.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "mayank-express-2026-cars.webm";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      recordingRef.current = false;
      setIsRecording(false);
      sceneRef.current?.showToast("WebM clip saved!");
      announce("WebM clip saved");
    };
    rec.start();
    window.setTimeout(() => {
      if (rec.state !== "inactive") rec.stop();
    }, 8000);
  }, [announce, togglePlay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dialog = dialogRef.current;
    if (!canvas) return undefined;

    const ink = new InkEngine();
    const audio = new TrainAudio();
    audioRef.current = audio;
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const scene = new MayankExpressScene(canvas, ink, {
      reduceMotion: reduceMotionQuery.matches,
      onBounce: () => audio.playClack(),
      onWave: () => audio.playWave(),
      onBotBeep: () => audio.playBotBeep(),
      onPurr: () => audio.playPurr(),
      onQuack: () => audio.playQuack(),
      onGuitar: () => audio.playGuitarPluck(),
      onSwitch: () => audio.playSwitch(),
      onTerminal: () => audio.playTerminalBlip(),
      onRainLevel: (lvl) => audio.setRainLevel(lvl),
      onTogglePlay: () => togglePlay(),
      onToggleSound: () => toggleSound(),
      onSnapshot: () => saveSnapshot(),
      onFullscreen: () => toggleFullscreen(),
      onOpenDialog: (idx) => openStationDialog(idx),
      onOpenSite: (station) => navigateToStation(station),
      onStationChange: (idx, st) => {
        audio.playStopChime();
        announce(`Car ${st.id}: ${st.name}`);
        if (dialogRef.current?.open) {
          setDialogIdx(idx);
          setDialogClock(scene.getClockText());
        }
      },
    });
    sceneRef.current = scene;

    // Apply loaded next/font CSS families to Canvas 2D
    const syncFonts = () => {
      scene.setFonts({
        display: readCssFontFamily("--font-display", '"Space Grotesk", system-ui, sans-serif'),
        rounded: readCssFontFamily("--font-fredoka", '"Fredoka", system-ui, sans-serif'),
        mono: readCssFontFamily("--font-jetbrains-mono", '"JetBrains Mono", ui-monospace, monospace'),
      });
      scene.render();
    };
    syncFonts();
    document.fonts?.ready?.then(() => {
      if (sceneRef.current === scene) syncFonts();
    });

    // Optional URL query params (?tod=night&stop=3&weather=rain&seated=1)
    const params = new URLSearchParams(window.location.search);
    const initTod = params.get("tod");
    if (initTod && ["auto", "day", "golden", "night"].includes(initTod)) scene.todMode = initTod;
    const initW = params.get("weather");
    if (initW && ["auto", "clear", "rain", "snow"].includes(initW)) {
      scene.weatherMode = initW;
      if (initW === "rain") scene.rainAmt = 1;
      if (initW === "snow") scene.snowAmt = 1;
    }
    const initStop = params.get("stop");
    if (initStop !== null) {
      const i = parseInt(initStop, 10);
      if (!Number.isNaN(i)) {
        scene.activeStop = ((i % STATIONS.length) + STATIONS.length) % STATIONS.length;
        scene.targetStop = scene.activeStop;
      }
    }
    if (params.get("seated") === "1") {
      scene.phase = "seated";
      scene.actorMode = "seated";
      scene.actorX = 688;
      scene.leftDoorOpen = 0;
      scene.packProg = 0;
      scene.catX = 296;
      scene.catRunning = false;
    }

    const startPlaying = !reduceMotionQuery.matches;
    isPlayingRef.current = startPlaying;
    scene.isPlaying = startPlaying;
    setPlayLabel(startPlaying ? "Pause animation" : "Play animation");

    let isTabVisible = !document.hidden;
    let rafId = null;
    let lastTs = 0;

    const tick = (ts) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (isPlayingRef.current && isTabVisible) {
        scene.step(dt);
        scene.render();
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTs = 0;
      }
    };

    const startLoop = () => {
      if (rafId == null && isPlayingRef.current && isTabVisible) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };
    loopStarterRef.current = startLoop;

    const whisperTimer = window.setTimeout(() => setWhisperHidden(true), 5600);

    let pointerDownX = 0;
    let pointerDownY = 0;
    let didDragRing = false;

    const onPointerMove = (ev) => {
      scene.setPointer(ev.clientX, ev.clientY);
      canvas.style.cursor =
        scene.dragRingIdx >= 0
          ? "grabbing"
          : scene.hoverZone?.id === "ring"
            ? "grab"
            : scene.hoverZone
              ? "pointer"
              : "default";
      if (!isPlayingRef.current) scene.render();
    };

    const onPointerDown = (ev) => {
      hideWhisper();
      pointerDownX = ev.clientX;
      pointerDownY = ev.clientY;
      didDragRing = scene.tryStartDrag(ev.clientX, ev.clientY);
      if (didDragRing) {
        canvas.setPointerCapture(ev.pointerId);
        canvas.style.cursor = "grabbing";
      }
    };

    const onPointerUp = (ev) => {
      if (didDragRing) {
        scene.releaseDrag();
        didDragRing = false;
        canvas.style.cursor = "pointer";
        if (!isPlayingRef.current) {
          isPlayingRef.current = true;
          scene.isPlaying = true;
          setPlayLabel("Pause animation");
          startLoop();
        }
        return;
      }
      if (Math.hypot(ev.clientX - pointerDownX, ev.clientY - pointerDownY) < 10) {
        const hit = scene.handleClick(ev.clientX, ev.clientY);
        if (hit && !isPlayingRef.current && hit !== "play_badge") scene.render();
      }
    };

    const onPointerLeave = () => {
      scene.hoverZone = null;
      if (scene.dragRingIdx < 0) canvas.style.cursor = "default";
    };

    const onDoubleClick = (ev) => {
      hideWhisper();
      scene.handleDoubleClick(ev.clientX, ev.clientY);
      if (!isPlayingRef.current) {
        isPlayingRef.current = true;
        scene.isPlaying = true;
        setPlayLabel("Pause animation");
        startLoop();
      }
    };

    const onKeyDown = (ev) => {
      if (dialogRef.current?.open) return;
      if (ev.code === "Space") {
        ev.preventDefault();
        hideWhisper();
        togglePlay();
      } else if (ev.key === "n" || ev.key === "N" || ev.key === "ArrowRight") {
        hideWhisper();
        scene.nextStop();
      } else if (ev.key === "p" || ev.key === "P" || ev.key === "ArrowLeft") {
        hideWhisper();
        scene.prevStop();
      } else if (ev.key === "f" || ev.key === "F") {
        toggleFullscreen();
      } else if (ev.key === "m" || ev.key === "M") {
        toggleSound();
      } else if (ev.key === "w" || ev.key === "W") {
        const m = ["auto", "clear", "rain", "snow"];
        scene.weatherMode = m[(m.indexOf(scene.weatherMode) + 1) % 4];
        scene.showToast(`Weather: ${scene.weatherMode.toUpperCase()}`);
      } else if (ev.key === "t" || ev.key === "T") {
        const m = ["auto", "day", "golden", "night"];
        scene.todMode = m[(m.indexOf(scene.todMode) + 1) % 4];
        scene.showToast(`Time: ${scene.todMode.toUpperCase()}`);
      }
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
    };

    const onResize = () => {
      scene.resize();
      scene.render();
    };

    const onReduceMotionChange = (ev) => {
      scene.reduceMotion = ev.matches;
    };

    const onDialogClose = () => {
      scene.pauseDwell = false;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("dblclick", onDoubleClick);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);
    reduceMotionQuery.addEventListener("change", onReduceMotionChange);
    dialog?.addEventListener("close", onDialogClose);

    scene.render();
    startLoop();

    return () => {
      window.clearTimeout(whisperTimer);
      if (rafId != null) cancelAnimationFrame(rafId);
      audio.setEnabled(false);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("dblclick", onDoubleClick);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      reduceMotionQuery.removeEventListener("change", onReduceMotionChange);
      dialog?.removeEventListener("close", onDialogClose);
      sceneRef.current = null;
      audioRef.current = null;
      loopStarterRef.current = null;
    };
  }, [
    announce,
    hideWhisper,
    navigateToStation,
    openStationDialog,
    saveSnapshot,
    toggleFullscreen,
    togglePlay,
    toggleSound,
  ]);

  const activeStation = STATIONS[dialogIdx] || STATIONS[0];
  const activeRoute = EXPRESS_PORTFOLIO_CONFIG.stationPaths[activeStation.id] || "/home";

  return (
    <main id="main-content" className="express-stage">
      <h1 className="express-visually-hidden">
        MAYANK SHARMA 2026 — Interactive Full-Screen Express Portfolio
      </h1>

      <canvas
        ref={canvasRef}
        id="express-scene-canvas"
        role="img"
        tabIndex={0}
        aria-label="Full-screen interactive express train portfolio for Mayank Sharma. Every object inside the train is clickable: overhead station dots, destination board, sun or moon, clouds, ceiling sconces, brass grab rings (draggable), luggage rack, origami crane, sleeping cat, chai mug, smartphone, Mayank, SYS robot, books and rubber duck, monstera plant, Git heatmap, terminal screen, clock and speedometer, equalizer bars, camera badge, and builder plaque."
      />

      <p
        className={`express-whisper${whisperHidden ? " is-hidden" : ""}`}
        aria-hidden="true"
      >
        20s per section · Click the door button or car sign to visit website
      </p>

      <div className="express-visually-hidden">
        <button type="button" onClick={togglePlay}>
          {playLabel}
        </button>
        <button type="button" onClick={() => sceneRef.current?.nextStop()}>
          Next station
        </button>
        <button type="button" onClick={toggleSound}>
          Toggle sound
        </button>
        <button
          type="button"
          onClick={() => openStationDialog(sceneRef.current?.activeStop ?? 0)}
        >
          Open station directory
        </button>
      </div>

      <div className="express-visually-hidden" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      <dialog
        ref={dialogRef}
        id="station-dialog"
        className="express-dialog"
        aria-labelledby="station-dialog-title"
      >
        <div className="express-dialog-card">
          <div className="express-dialog-head">
            <div>
              <p className="express-dialog-kicker">
                CAR {activeStation.id} / 08 · {activeRoute} · {dialogClock}
              </p>
              <h2 id="station-dialog-title">{activeStation.name}</h2>
            </div>
            <button
              type="button"
              className="express-dialog-close"
              aria-label="Close station card"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>

          <p className="express-dialog-desc">{activeStation.desc}</p>

          <div className="express-dialog-stats">
            {(activeStation.stats || []).map((stat) => (
              <span key={stat} className="express-dialog-stat">
                {stat}
              </span>
            ))}
          </div>

          <ul className="express-dialog-highlights">
            {(activeStation.highlights || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="express-dialog-tags">
            {activeStation.tags.map((tag) => (
              <span key={tag} className="express-dialog-tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="express-station-strip" role="group" aria-label="Jump to station">
            {STATIONS.map((st, i) => (
              <button
                key={st.id}
                type="button"
                className={`express-station-jump${i === dialogIdx ? " is-current" : ""}`}
                onClick={() => {
                  sceneRef.current?.jumpToStation(i, true);
                  dialogRef.current?.close();
                }}
              >
                {st.id} {st.name}
              </button>
            ))}
          </div>

          <div className="express-dialog-footer">
            <button type="button" className="express-dlg-btn" onClick={saveSnapshot}>
              Save PNG
            </button>
            <button type="button" className="express-dlg-btn" onClick={recordClip}>
              {isRecording ? "Recording…" : "Record 8s"}
            </button>
            <button type="button" className="express-dlg-btn" onClick={toggleFullscreen}>
              Fullscreen
            </button>
            <button
              type="button"
              className="express-dlg-btn"
              onClick={() => {
                dialogRef.current?.close();
                sceneRef.current?.prevStop();
              }}
            >
              ← Prev Car
            </button>
            <button
              type="button"
              className="express-dlg-btn"
              onClick={() => {
                dialogRef.current?.close();
                sceneRef.current?.nextStop();
              }}
            >
              Next Car →
            </button>
            <button
              type="button"
              className="express-dlg-btn express-dlg-primary"
              onClick={() => {
                dialogRef.current?.close();
                navigateToStation(activeStation);
              }}
            >
              Open {activeStation.name} ↗
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
