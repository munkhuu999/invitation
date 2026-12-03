
"use client";

import { useEffect, useRef, useState } from "react";

const EVENT = {
  date: "2026 оны 12 сарын 17",
  title: "ШИНЭ ЖИЛИЙН БАЯР",
  message:
    "Таныг 2026 оны 12 сарын 17-нд болох шинэ жилийн баярын арга хэмжээнд хүрэлцэн ирэхийг урьж байна. Хамтдаа мартагдашгүй нэгэн үдшийг өнгөрүүлцгээе.",
  location: "Байршлыг удахгүй зарлана",
  address: "",
  time: "18:00 цагт",
};

export default function Home() {
  const [started, setStarted] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [cardVisible, setCardVisible] = useState(false);
  const [textVisible, setTextVisible] = useState(false);
  const [muted, setMuted] = useState(false);
  const [snowflakes, setSnowflakes] = useState([]);

  const audioContextRef = useRef(null);
  const melodyTimerRef = useRef(null);
  const trainAudioRef = useRef(null);
  const mutedRef = useRef(false);

  // // Generate snowflakes after hydration
  // useEffect(() => {
  //   const flakes = Array.from({ length: 75 }, (_, i) => ({
  //     id: i,
  //     left: `${Math.random() * 100}%`,
  //     delay: `${Math.random() * 12}s`,
  //     duration: `${6 + Math.random() * 9}s`,
  //     size: `${3 + Math.random() * 5}px`,
  //     drift: `${Math.random() * 100 - 50}px`,
  //   }));

  //   setSnowflakes(flakes);
  // }, []);
  // Generate snowflakes after hydration
useEffect(() => {
  const flakes = Array.from({ length: 75 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 12}s`,
    duration: `${7 + Math.random() * 9}s`,
    size: `${6 + Math.random() * 7}px`,
    drift: `${Math.random() * 100 - 50}px`,
  }));

  setSnowflakes(flakes);
}, []);

  // Invitation animation
  useEffect(() => {
    if (!started) return;

    const first = setTimeout(() => {
      setEnvelopeOpen(true);
    }, 500);

    const second = setTimeout(() => {
      setCardVisible(true);
    }, 1700);

    const third = setTimeout(() => {
      setTextVisible(true);
    }, 3000);

    return () => {
      clearTimeout(first);
      clearTimeout(second);
      clearTimeout(third);
    };
  }, [started]);

  const stopMelody = () => {
    if (melodyTimerRef.current) {
      clearTimeout(melodyTimerRef.current);
      melodyTimerRef.current = null;
    }
  };

  // Start invitation
  const startInvitation = async () => {
    if (started) return;

    setStarted(true);

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (AudioContextClass) {
        audioContextRef.current = new AudioContextClass();

        if (audioContextRef.current.state === "suspended") {
          await audioContextRef.current.resume();
        }
      }

      if (trainAudioRef.current) {
        trainAudioRef.current.volume = 0.25;
        trainAudioRef.current.loop = true;

        await trainAudioRef.current.play().catch(() => {});
      }
    } catch (error) {
      console.error("Audio error:", error);
    }
  };

  // Toggle music
  const toggleMusic = async () => {
    const nextMuted = !mutedRef.current;

    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    if (nextMuted) {
      stopMelody();

      if (trainAudioRef.current) {
        trainAudioRef.current.pause();
      }

      if (audioContextRef.current) {
        await audioContextRef.current.suspend();
      }
    } else {
      if (audioContextRef.current) {
        await audioContextRef.current.resume();
      }

      if (trainAudioRef.current) {
        await trainAudioRef.current.play().catch(() => {});
      }
    }
  };

  // Cleanup audio
  useEffect(() => {
    return () => {
      stopMelody();

      if (trainAudioRef.current) {
        trainAudioRef.current.pause();
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const mapUrl = EVENT.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        EVENT.address
      )}`
    : null;

  return (
    <main
      className="
        relative isolate flex min-h-svh flex-col
        items-center justify-center overflow-hidden
        bg-[radial-gradient(ellipse_at_50%_35%,rgba(130,24,52,0.55),transparent_60%),linear-gradient(135deg,#16050d_0%,#3b071b_48%,#16050d_100%)]
        px-5 py-10
        max-[600px]:px-3 max-[600px]:py-6
      "
    >
      {/* Background glow */}

      <div
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-[radial-gradient(circle_at_15%_20%,rgba(222,181,104,0.12),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(222,181,104,0.1),transparent_25%)]
        "
      />

      {/* Snow */}

      <div className="snow-layer">
        {snowflakes.map((snow) => (
          <span
            key={snow.id}
            className="snowflake"
            style={{
              left: snow.left,
              animationDelay: snow.delay,
              animationDuration: snow.duration,
              width: snow.size,
              height: snow.size,
              "--drift": snow.drift,
            }}
          />
        ))}
      </div>

      {/* Train ambience */}

      <audio
        ref={trainAudioRef}
        src="/train.mp3"
        preload="none"
      />

      {/* Music button */}

      {started && (
        <button
          onClick={toggleMusic}
          aria-label={muted ? "Хөгжим асаах" : "Хөгжим унтраах"}
          className="
            fixed right-[25px] top-[25px] z-20
            border border-[rgba(217,182,111,0.6)]
            bg-[rgba(40,5,18,0.8)]
            px-4 py-3 font-sans text-[11px]
            text-[#fff0bd] backdrop-blur-[10px]
            cursor-pointer
            max-[600px]:right-3 max-[600px]:top-3
            max-[600px]:px-3 max-[600px]:py-[9px]
          "
        >
          {muted ? "🔇 Хөгжим асаах" : "🔊 Хөгжим унтраах"}
        </button>
      )}

      {/* Main content */}

      <section
        className="
          relative z-[6] flex min-h-[650px]
          w-full items-center justify-center
          [perspective:1200px]
          max-[600px]:min-h-[620px]
        "
      >
        {/* Welcome screen */}

        {!started && (
          <div className="w-full text-center animate-[welcomeAppear_1.2s_ease_both]">
            <div className="mb-6 text-[25px] tracking-[15px] text-[#fff0bd]">
              ✦ ✧ ✦
            </div>

            <p
              className="
                mb-5 text-xs tracking-[8px] text-[#d9b66f]
                max-[600px]:text-[10px]
                max-[600px]:tracking-[5px]
              "
            >
              Таныг урьж байна
            </p>

            <h1
              className="
                m-0
                text-[clamp(55px,11vw,110px)]
                font-bold
                leading-[0.95]
                tracking-[5px]
                text-[#fff4d8]
                [text-shadow:0_1px_0_#d9b66f,0_2px_0_#c49a4a,0_3px_0_#a77b32,0_4px_0_#80551f,0_8px_15px_rgba(0,0,0,0.7),0_0_30px_rgba(246,226,169,0.4)]
                max-[600px]:text-[60px]
              "
            >
              Шинэ жилийн баяр

              <br />

              <span
                className="
                  mt-3 inline-block text-[1.2em]
                  font-bold tracking-[15px]
                  text-[#d9b66f]
                  [text-shadow:0_1px_0_#fff0bd,0_2px_0_#d9b66f,0_3px_0_#a77b32,0_5px_0_#80551f,0_9px_15px_rgba(0,0,0,0.7),0_0_35px_rgba(246,226,169,0.6)]
                "
              >
                2026
              </span>
            </h1>

            <p
              className="
                my-[35px] font-sans text-[15px]
                tracking-[3px] text-[#f1dfc4]
                max-[600px]:text-xs
              "
            >
              Шинэ жилийн баярын урилга
            </p>

            <button
              onClick={startInvitation}
              className="
                open-button
                min-w-[250px]
                font-sans
                max-[600px]:min-w-[220px]
                max-[600px]:gap-[10px]
                max-[600px]:px-[25px]
                max-[600px]:py-[15px]
                max-[600px]:text-xs
                max-[600px]:tracking-[2px]
              "
            >
              <span>✦</span>
              УРИЛГЫГ НЭЭХ
              <span>✦</span>
            </button>

            <p
              className="
                mt-[45px] text-[10px]
                tracking-[4px]
                text-[rgba(246,226,169,0.6)]
              "
            >
              ТАНЫГ ОНЦГОЙ ҮДЭШ ХҮЛЭЭЖ БАЙНА
            </p>
          </div>
        )}

        {/* Envelope screen */}

        {started && (
          <div className="flex w-full flex-col items-center">
            {/* Envelope */}

            <div
              className={`
                relative h-[290px] w-[min(440px,85vw)]
                [transform-style:preserve-3d]
                max-[600px]:h-[250px]
                max-[600px]:w-[90vw]
                ${
                  envelopeOpen
                    ? "envelope-open"
                    : ""
                }
              `}
            >
              {/* Back */}

              <div
                className="
                  absolute inset-0 z-[1]
                  border border-[rgba(217,182,111,0.5)]
                  bg-[linear-gradient(145deg,#a90025,#570014)]
                  shadow-[0_25px_60px_rgba(0,0,0,0.5)]
                "
              />

              {/* Invitation letter */}

              <div
                className="
                  pointer-events-none absolute inset-0 z-[2]
                  flex items-end justify-center
                "
              >
                <div
                  className={`
                    pointer-events-auto absolute bottom-[10px]
                    min-h-[520px] w-[min(390px,90vw)]
                    bg-[#f6edda] p-[10px] text-[#3d1220]
                    shadow-[0_15px_50px_rgba(0,0,0,0.45)]
                    transition-[transform,opacity]
                    duration-[1300ms]
                    [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)]
                    ${
                      cardVisible
                        ? "translate-y-[-175px] rotate-0 scale-100 opacity-100"
                        : "translate-y-[100px] rotate-x-[-15deg] scale-[0.85] opacity-0"
                    }
                    max-[600px]:min-h-[480px]
                    max-[600px]:w-[88vw]
                    ${
                      cardVisible
                        ? "max-[600px]:translate-y-[-145px]"
                        : ""
                    }
                  `}
                >
                  <div
                    className="
                      min-h-[500px] border border-[#bd9856]
                      px-[22px] py-[25px]
                      outline outline-1
                      outline-[rgba(189,152,86,0.4)]
                      outline-offset-[-6px]
                      max-[600px]:min-h-[460px]
                      max-[600px]:px-[15px]
                      max-[600px]:py-5
                    "
                  >
                    <div className="text-center">
                      <div className="text-xl tracking-[5px] text-[#b18b4c]">
                        ✦　✧　✦
                      </div>

                      <p
                        className="
                          my-[15px] font-sans text-[9px]
                          tracking-[3px] text-[#94703d]
                        "
                      >
                        YOU ARE CORDIALLY INVITED TO
                      </p>

                      <h2
                        className="
                          my-[15px] text-[clamp(28px,6vw,40px)]
                          font-normal leading-[1.1]
                          tracking-[2px] text-[#64152d]
                        "
                      >
                        NEW YEAR

                        <span className="mt-[5px] block text-[0.55em] tracking-[5px]">
                          CELEBRATION
                        </span>
                      </h2>

                      <div
                        className="
                          my-[22px] flex items-center gap-[15px]
                          text-[#b18b4c]
                          before:h-px before:flex-1
                          before:bg-[#c6a76d] before:content-['']
                          after:h-px after:flex-1
                          after:bg-[#c6a76d] after:content-['']
                        "
                      >
                        <span>✦</span>
                      </div>

                      <p className="my-[5px] mb-[18px] text-[50px] tracking-[8px] text-[#a67c3d]">
                        2026
                      </p>

                      {/* Details */}

                      <div
                        className={`
                          translate-y-[15px]
                          transition-all duration-1000
                          ${
                            textVisible
                              ? "translate-y-0 opacity-100"
                              : "opacity-0"
                          }
                        `}
                      >
                        <p
                          className="
                            my-[15px] mb-[25px]
                            font-sans text-[13px]
                            leading-[1.8] text-[#563443]
                            max-[600px]:text-xs
                          "
                        >
                          {EVENT.message}
                        </p>

                        <div
                          className="
                            my-[13px] flex items-center
                            justify-center gap-3
                            font-sans text-[13px]
                            text-[#5b2938]
                            max-[600px]:text-xs
                          "
                        >
                          <span className="text-[17px]">📅</span>
                          <span>{EVENT.date}</span>
                        </div>

                        <div
                          className="
                            my-[13px] flex items-center
                            justify-center gap-3
                            font-sans text-[13px]
                            text-[#5b2938]
                            max-[600px]:text-xs
                          "
                        >
                          <span className="text-[17px]">🕕</span>
                          <span>{EVENT.time}</span>
                        </div>

                        <div
                          className="
                            my-[13px] flex items-center
                            justify-center gap-3
                            font-sans text-[13px]
                            text-[#5b2938]
                            max-[600px]:text-xs
                          "
                        >
                          <span className="text-[17px]">📍</span>

                          {mapUrl ? (
                            <a
                              href={mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#7b4d23] underline"
                            >
                              {EVENT.address}
                            </a>
                          ) : (
                            <span>{EVENT.location}</span>
                          )}
                        </div>

                        <div
                          className="
                            mt-[30px] flex justify-center
                            gap-3 font-sans text-[9px]
                            tracking-[2px] text-[#9d7741]
                          "
                        >
                          <span>WITH LOVE</span>
                          <span>✦</span>
                          <span>SEE YOU THERE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Envelope front */}

              <div
                className="
                  absolute inset-0 z-[4]
                  border-b border-[#d9b66f]
                  bg-[linear-gradient(145deg,#b9002b,#680015)]
                  [clip-path:polygon(0_0,50%_58%,100%_0,100%_100%,0_100%)]
                "
              />

              {/* Envelope flap */}

              <div
                className={`
                  absolute inset-0 origin-top
                  bg-[linear-gradient(145deg,#d00032,#750019)]
                  [clip-path:polygon(0_0,100%_0,50%_62%)]
                  transition-transform duration-1000
                  ${
                    envelopeOpen
                      ? "z-0 [transform:rotateX(180deg)]"
                      : "z-[5] [transform:rotateX(0deg)]"
                  }
                  [backface-visibility:hidden]
                `}
              />

              {/* Seal */}

              <div
                className={`
                  absolute left-1/2 top-[42%] z-[6]
                  flex h-12 w-12 -translate-x-1/2
                  -translate-y-1/2 items-center justify-center
                  rounded-full border-2 border-[#fff0bd]
                  bg-[radial-gradient(circle,#fff1b5,#e8c36d,#96652e)]
                  text-[22px] text-[#7a0018]
                  transition-all duration-500
                  ${
                    envelopeOpen
                      ? "scale-50 opacity-0"
                      : "scale-100 opacity-100"
                  }
                `}
              >
                ✦
              </div>
            </div>

            {/* Caption */}

            <p
              className="
                relative z-[8] mt-5
                text-xs tracking-[3px]
                text-[rgba(246,226,169,0.7)]
              "
            >
              Онцгой үдэш хүлээж байна...
            </p>
          </div>
        )}
      </section>

      {/* Footer */}

      <footer
        className="
          absolute bottom-5 z-[10]
          flex gap-[15px]
          text-[9px] tracking-[4px]
          text-[rgba(246,226,169,0.5)]
        "
      >
        <span>✦</span>
        Шинэ он 2026
        <span>✦</span>
      </footer>
    </main>
  );
}
