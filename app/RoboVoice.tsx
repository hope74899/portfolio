"use client";
import { useEffect, useRef, useState } from "react";

const lines: Record<string, string> = {
  intro: "Hey there, I’m Robo! Let me show you what Rashid’s been building.",
  wave: "Hey there!",
  spin: "Spinning up the server… literally!",
  hold: "Umm… what’s happening?",
  spring: "Put me back!",
  rise: "Woo! Fully charged. Let’s go!",
  wake: "Oh! You’re back!",
};
export default function RoboVoice() {
  const player = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(false);
  const [clip, setClip] = useState("");
  const [notice, setNotice] = useState("");
  const play = useRef<() => void>(() => {});
  const toggle = useRef<() => void>(() => {});
  useEffect(() => {
    const audio = player.current!;
    let isMuted = false;
    // Reset the greeting on each page load
    let greeted = false;
    let current = "";
    let playbackId = 0;
    let fallback: SpeechSynthesisUtterance | null = null;
    let timer: number;
    function notify(message: string) {
      clearTimeout(timer);
      setNotice(message);
      timer = window.setTimeout(() => setNotice(""), 4000);
    }
    try {
      isMuted = localStorage.roboMuted === "1";
    } catch {}
    setMuted(isMuted);
    function stop() {
      // Ignore events from previous clips
      playbackId++;
      clearTimeout(timer);
      setNotice("");
      if (fallback) {
        fallback = null;
        window.speechSynthesis.cancel();
      }
      audio.pause();
      current = "";
      setClip("");
      delete document.body.dataset.speaking;
    }
    function setSoundEnabled(value: boolean) {
      isMuted = !value;
      setMuted(isMuted);
      try {
        localStorage.roboMuted = isMuted ? "1" : "0";
      } catch {}
      if (isMuted) stop();
    }
    function say(name: string) {
      if (!Object.hasOwn(lines, name) || document.hidden) return;

      if (isMuted || (current === "intro" && name !== "intro")) return;
      stop();
      const token = playbackId;
      current = name;

      function started() {
        if (token !== playbackId) return;
        clearTimeout(timer);
        if (name === "intro") greeted = true;
        setClip(name);
        document.body.dataset.speaking = name;
        const estimate = lines[name].length * 70;
        const ms =
          !fallback && Number.isFinite(audio.duration)
            ? audio.duration * 1000
            : estimate;
        window.dispatchEvent(
          new CustomEvent("robo-say", { detail: { text: lines[name], ms } }),
        );
      }
      function failed() {
        if (token !== playbackId) return;
        stop();
        notify("Audio unavailable. Tap Meet Robo to retry.");
      }
      // Use device speech if a clip fails
      function useDeviceVoice() {
        if (token !== playbackId || fallback) return;
        audio.pause();
        if (!window.speechSynthesis) {
          failed();
          return;
        }
        fallback = new SpeechSynthesisUtterance(lines[name]);
        fallback.lang = "en-US";
        fallback.pitch = 1.2;
        if (name === "rise") fallback.rate = 1.15;
        fallback.onstart = started;
        fallback.onerror = failed;
        fallback.onend = () => {
          if (token === playbackId) stop();
        };
        timer = window.setTimeout(failed, 4000);
        window.speechSynthesis.speak(fallback);
      }
      audio.src = "/robo/" + name + ".mp3?v=4";
      timer = window.setTimeout(useDeviceVoice, 4000);
      audio
        .play()
        .then(started)
        .catch((error) => {
          if (token !== playbackId || fallback) return;
          clearTimeout(timer);
          // Browsers may require a tap before sound can start
          if (error.name === "NotAllowedError") {
            stop();
            notify("Tap Robo or Meet Robo to turn on sound.");
            return;
          }
          useDeviceVoice();
        });
    }
    function onRoboEnter(event: Event) {
      if (isMuted || document.hidden) return;
      event.preventDefault();
      if (!greeted && current !== "intro") say("intro");
    }
    play.current = () => {
      setSoundEnabled(true);
      say("intro");
    };
    toggle.current = () => setSoundEnabled(isMuted);
    function react(event: Event) {
      const reaction = (event as CustomEvent<string>).detail;
      if ((greeted || reaction === "rise") && reaction !== "intro")
        say(reaction);
    }
    function hide() {
      if (document.hidden) {
        stop();
      }
    }
    window.addEventListener("robo-enter", onRoboEnter);

    window.addEventListener("robo-reaction", react);
    document.addEventListener("visibilitychange", hide);
    audio.onended = stop;
    return () => {
      stop();
      window.removeEventListener("robo-enter", onRoboEnter);

      audio.onended = null;
      window.removeEventListener("robo-reaction", react);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  return (
    <>
      <audio ref={player} preload="auto" src="/robo/intro.mp3?v=4" />
      <button
        className="sound"
        type="button"
        onClick={() => toggle.current()}
        title={muted ? "Enable Robo’s voice" : "Mute Robo"}
        aria-label="Mute Robo"
        aria-pressed={muted}
      >
        <svg
          viewBox="0 0 24 24"
          width="19"
          height="19"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          <path
            d={muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12"}
          />
        </svg>
      </button>
      <button
        type="button"
        className="listen"
        onClick={() => (clip === "intro" ? toggle.current() : play.current())}
      >
        {clip === "intro" ? "■  Stop & mute" : "▶  Meet Robo"}
      </button>
      <span className="voice-caption" role="status">
        {lines[clip] || notice}
      </span>
    </>
  );
}
