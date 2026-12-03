"use client";

import { useEffect, useRef, useState } from "react";

const EVENT = {
  date: "2026 оны 12 сарын 17",
  message:
    "Таныг шинэ жилийн баярын арга хэмжээнд хүрэлцэн ирэхийг урьж байна. Хамтдаа мартагдашгүй нэгэн үдшийг өнгөрүүлцгээе.",
  time: "18:00 цагт",
  venueName: "Очир титэм ресторан",
  address:
    "Хороололын эцэст, Е-Март -ийн урд, Улаанбаатар хот, Баянгол дүүрэг, 32-р хороо", 
  phones: ["86118611"],
  // Яг тодорхой байршлын холбоостой бол энд солиорой
  mapUrl:"https://maps.app.goo.gl/85VeoGcmgjnNb8N88",
    // "https://www.google.com/maps/search/?api=1&query=" +
    // encodeURIComponent("Очир титэм ресторан, Улаанбаатар"),
  signature:
    "Хүндэтгэсэн: Вагон ашиглалтын депогийн санхүү тасгийн хамт олноос. ",
    signer: "Шинэ жилийн комисс",
};

/* 2026 оны 12 сар: 1-ний өдөр Мягмар гараг (Даваагаас эхэлбэл 1 хоосон нүд) */
const WEEKDAYS = ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"];
const START_OFFSET = 1;
const DAYS_IN_MONTH = 31;
const EVENT_DAY = 17;

const calendarCells = [
  ...Array(START_OFFSET).fill(null),
  ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
];
while (calendarCells.length % 7 !== 0) calendarCells.push(null);

/*
  stage:
  0 - нээхийн өмнөх нүүр
  1 - дугтуй томорч гарч ирнэ
  2 - дугтуйн таг нээгдэнэ
  3 - цаас дугтуйн дотроос гарна
  4 - цаас дугтуйн урд талд суурьшина
  5 - текст гарч ирнэ, цаас scroll хийгдэнэ
*/

export default function Home() {
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState(0);
  const [muted, setMuted] = useState(false);
  const [snowflakes, setSnowflakes] = useState([]);

  const audioContextRef = useRef(null);
  const melodyTimerRef = useRef(null);
  const trainAudioRef = useRef(null);
  const mutedRef = useRef(false);
  const letterRef = useRef(null);

  // Snowflakes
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

  // Invitation animation sequence
  useEffect(() => {
    if (!started) return;

    const timers = [
      setTimeout(() => setStage(2), 1500),
      setTimeout(() => setStage(3), 2800),
      setTimeout(() => setStage(4), 4300),
      setTimeout(() => setStage(5), 5500),
    ];

    return () => timers.forEach(clearTimeout);
  }, [started]);

  // Цаас өөрөө доош гүйнэ (хэрэглэгч хүрвэл зогсоно)
  useEffect(() => {
    if (stage < 5) return;

    const el = letterRef.current;
    if (!el) return;

    const SPEED = 35; // px/секунд, хурдыг эндээс тохируулна
    let raf;
    let last = null;
    let pos = el.scrollTop;
    let stopped = false;

    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };

    const step = (t) => {
      if (stopped) return;
      if (last === null) last = t;
      const dt = (t - last) / 1000;
      last = t;

      pos += SPEED * dt;
      el.scrollTop = pos;

      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) return;
      raf = requestAnimationFrame(step);
    };

    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((e) => el.addEventListener(e, stop, { passive: true }));

    const startTimer = setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, 2000);

    return () => {
      clearTimeout(startTimer);
      stop();
      events.forEach((e) => el.removeEventListener(e, stop));
    };
  }, [stage]);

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
    setStage(1);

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

  const detailRow =
    "my-[14px] flex items-center justify-center gap-3 font-sans text-[16px] text-[#5b2938] max-[600px]:text-[14px]";

  return (
    <main
      className="
        relative isolate flex min-h-svh flex-col
        items-center justify-center overflow-x-hidden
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
      <audio ref={trainAudioRef} src="/train.mp3" preload="none" />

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
          <div className={`env-stage ${stage >= 4 ? "is-shifted" : ""}`}>
            <div className="env-wrap">
              {/* Back */}
              <div
                className="
                  absolute inset-0 z-[1]
                  border border-[rgba(217,182,111,0.5)]
                  bg-[linear-gradient(145deg,#a90025,#570014)]
                  shadow-[0_25px_60px_rgba(0,0,0,0.5)]
                "
              />

              {/* Letter (дугтуйн ард -> урд руу шилжинэ) */}
              <div
                className={`env-letter-layer ${stage >= 4 ? "is-front" : ""}`}
              >
                <div
                  ref={letterRef}
                  className={`
                    env-letter pointer-events-auto
                    bg-[#f6edda] p-[10px] text-[#3d1220]
                    shadow-[0_15px_50px_rgba(0,0,0,0.45)]
                    ${stage >= 3 ? "is-rising" : ""}
                    ${stage >= 4 ? "is-front" : ""}
                    ${stage >= 5 ? "is-scroll" : ""}
                  `}
                >
                  <div
                    className="
                      min-h-full border border-[#bd9856]
                      px-[34px] py-[30px]
                      outline outline-1
                      outline-[rgba(189,152,86,0.4)]
                      outline-offset-[-6px]
                      max-[600px]:px-[18px]
                      max-[600px]:py-6
                    "
                  >
                    <div className="text-center">
                      <div className="text-2xl tracking-[5px] text-[#b18b4c]">
                        ✦　✧　✦
                      </div>

                      <p className="my-[15px] font-sans text-[11px] tracking-[3px] text-[#94703d]">
                       ТАНЫГ ХҮНДЭТГЭН УРЬЖ БАЙНА
                      </p>

              <h2
  className="
    my-[15px] text-[clamp(28px,6.5vw,44px)]
    font-normal leading-[1.1]
    tracking-[2px] text-[#64152d]
    max-[600px]:text-[clamp(26px,8vw,34px)]
    max-[600px]:tracking-[1px]
  "
>
  ШИНЭ ЖИЛИЙН
  <span className="mt-[5px] block text-[0.8em] tracking-[5px]">
    БАЯР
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

                      <p className="my-[5px] mb-[20px] text-[58px] tracking-[8px] text-[#a67c3d] max-[600px]:text-[50px]">
                        2026
                      </p>

                      {/* Details */}
                      <div
                        className={`
                          transition-all duration-1000
                          ${
                            stage >= 5
                              ? "translate-y-0 opacity-100"
                              : "translate-y-[15px] opacity-0"
                          }
                        `}
                      >
                        <p
                          className="
                            my-[15px] mb-[24px]
                            font-sans text-[15px]
                            leading-[1.85] text-[#563443]
                            max-[600px]:text-[14px]
                          "
                        >
                          {EVENT.message}
                        </p>

                        {/* Date */}
                        <div className={detailRow}>
                          <span className="text-[20px]">📅</span>
                          <span>{EVENT.date}</span>
                        </div>

                        {/* Calendar */}
                        <div className="mx-auto mt-6 max-w-[400px]">
                          <h3 className="mb-4 text-[30px] font-normal italic text-[#64152d]">
                            Арван хоёрдугаар сар
                          </h3>

                          <div className="mb-2 grid grid-cols-7 font-sans text-[11px] tracking-[1px] text-[#94703d]">
                            {WEEKDAYS.map((d) => (
                              <span key={d}>{d}</span>
                            ))}
                          </div>

                          <div className="grid grid-cols-7 border-l border-t border-[#d9bd85]">
                            {calendarCells.map((day, i) => (
                              <div
                                key={i}
                                className="
                                  relative flex h-[46px] items-center
                                  justify-center border-b border-r
                                  border-[#d9bd85] font-sans text-[16px]
                                  text-[#3d1220]
                                  max-[600px]:h-[42px]
                                "
                              >
                                {day === EVENT_DAY && (
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="absolute inset-0 m-auto h-[38px] w-[38px]"
                                    fill="none"
                                    stroke="#b88632"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2 0 3.5 1.1 5.3 3 1.8-1.9 3.3-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
                                  </svg>
                                )}
                                <span
                                  className={`relative ${
                                    day === EVENT_DAY ? "font-bold" : ""
                                  }`}
                                >
                                  {day}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <p className="mt-6 font-sans text-[15px] text-[#3d1220]">
                          2026 оны 12 дугаар сарын 17, Пүрэв гараг
                        </p>

                        <div className="my-6 flex items-center gap-3 text-[#b18b4c] before:h-px before:flex-1 before:bg-[#c6a76d] before:content-[''] after:h-px after:flex-1 after:bg-[#c6a76d] after:content-['']">
                          <span className="text-[11px]">◆</span>
                        </div>

                        {/* Time */}
                        <p className="font-sans text-[11px] tracking-[4px] text-[#94703d]">
                          ЭХЛЭХ ЦАГ
                        </p>
                        <p className="mt-2 text-[34px] tracking-[2px] text-[#3d1220]">
                          {EVENT.time}
                        </p>

                        <div className="my-7 flex items-center gap-3 text-[#b18b4c] before:h-px before:flex-1 before:bg-[#c6a76d] before:content-[''] after:h-px after:flex-1 after:bg-[#c6a76d] after:content-['']">
                          <span className="text-[11px]">◆</span>
                        </div>

                        {/* Venue */}
                        <h3 className="text-[26px] font-normal leading-[1.25] tracking-[3px] text-[#64152d] max-[600px]:text-[22px]">
                          {EVENT.venueName}
                        </h3>

                        <p className="mx-auto mt-4 max-w-[390px] font-sans text-[15px] leading-[1.85] text-[#563443] max-[600px]:text-[14px]">
                          {EVENT.address}
                        </p>

                        <p className="mt-6 font-sans text-[12px] tracking-[4px] text-[#94703d]">
                          The Golden Hour
                        </p>

                        {/* <div className="mt-3 flex flex-col items-center gap-2">
                          {EVENT.phones.map((phone) => (
                            <a
                              key={phone}
                              href={`tel:${phone}`}
                              className="border-b border-[#d9bd85] px-4 pb-1 text-[24px] tracking-[2px] text-[#3d1220]"
                            >
                              {phone}
                            </a>
                          ))}
                        </div> */}

                        <a
                          href={EVENT.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            mx-auto mt-7 inline-flex items-center gap-3
                            rounded-full border border-[#d9b66f]
                            bg-[#4b071b] px-8 py-4
                            font-sans text-[12px] font-bold
                            tracking-[3px] text-[#f6dfa0]
                            shadow-[0_6px_16px_rgba(75,7,27,0.35)]
                          "
                        >
                          <span>📍</span>
                          ГАЗРЫН ЗУРАГ НЭЭХ
                        </a>

                        {/* Signature */}
                        <div className="mt-10 border-t border-[rgba(184,134,50,0.4)] pt-6">
                          <p className="mx-auto max-w-[390px] text-[17px] italic leading-[1.8] text-[#64152d] max-[600px]:text-[15px]">
                            {EVENT.signature}
                          </p>
                          <p className="mt-2 text-[19px] font-bold italic text-[#64152d] max-[600px]:text-[17px]">
                               {EVENT.signer}
                           </p>
                          <div className="mt-4 text-[#b18b4c]">✦</div>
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
              <div className={`env-flap ${stage >= 2 ? "is-open" : ""}`} />

              {/* Seal */}
              <div
                className={`
                  absolute left-1/2 top-[54%] z-[6]
                  flex h-12 w-12 -translate-x-1/2
                  -translate-y-1/2 items-center justify-center
                  rounded-full border-2 border-[#fff0bd]
                  bg-[radial-gradient(circle,#fff1b5,#e8c36d,#96652e)]
                  text-[22px] text-[#7a0018]
                  transition-all duration-500
                  ${
                    stage >= 2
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
              className={`
                relative z-[8] mt-5 text-xs tracking-[3px]
                text-[rgba(246,226,169,0.7)]
                transition-opacity duration-700
                ${stage >= 4 ? "opacity-0" : "opacity-100"}
              `}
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