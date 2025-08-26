import React, { useRef, useState } from "react";

type Puzzle = {
  id: number;
  question: string;
  example: string;
  hint: string;
  bg: string; // public path
};

type Gift = { x: number; y: number; rotation: number; id: number };

const App: React.FC = () => {
  const [stage, setStage] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, string>>({});
  const [gifts, setGifts] = useState<Gift[]>([]);
  const confettiCanvas = useRef<HTMLCanvasElement>(null);

  // ----- Puzzles (ใช้ชื่อไฟล์ของคุณโดยตรง) -----
  const puzzles: Puzzle[] = [
    {
      id: 1,
      question:
        "You were born on August 28, 1999 ✨ Calculate your Life Force Number: 2+8+8+1+9+9+9 = ? (Divide by 7)",
      example: "7",
      hint: "Sum all digits and divide by 7",
      bg: "/images/1bg_birthday.jpg",
    },
    {
      id: 2,
      question:
        "You love creating new things in technology 🖥️ Name the software project you most want to build.",
      example: "My next mobile app",
      hint: "Think about a project you want to create",
      bg: "/images/2bg_programmer.jpg",
    },
    {
      id: 3,
      question:
        "When you feel discouraged, recall your most recent achievement. Write 1 word that represents it.",
      example: "Promotion",
      hint: "A word that represents your recent success",
      bg: "/images/2bg_programmer.jpg",
    },
    {
      id: 4,
      question:
        "Imagine Krataii is your teammate in this adventure. What’s one sentence about how she makes the journey more fun?",
      example: "She always makes coding feel like a game!",
      hint: "Think of a small way she brings positive vibes or joy to your day",
      bg: "/images/1bg_birthday.jpg",
    },
    {
      id: 5,
      question:
        "Combine all the words/numbers from previous rooms → special birthday inspirational message 🎉",
      example: "7, My next mobile app, Promotion, She motivates me",
      hint: "Use numbers/keywords from previous answers",
      bg: "/images/3bg_pokemon.jpg",
    },
  ];

  // ----- Pokémon ที่ลอยบนหน้าจอ (ใช้ไฟล์ของคุณ) -----
  const pokemons = [
    {
      src: "/images/4char_pikachu.png",
      bottom: 40,
      left: 40,
      size: 110,
      delay: "0s",
    },
    {
      src: "/images/5char_bulbasaur.png",
      bottom: 70,
      left: 260,
      size: 100,
      delay: "0.4s",
    },
    {
      src: "/images/6char_charmander.png",
      bottom: 50,
      left: 430,
      size: 120,
      delay: "0.8s",
    },
  ];

  // ----- ตรวจคำตอบ -----
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnswers((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const checkKeyword = (id: number, value: string) => {
    const text = (value || "").toLowerCase();
    switch (id) {
      case 2:
        return /project|software|app|code|development/.test(text);
      case 3:
        return /achievement|success|win|complete|done|accomplish|progress|goal|self|myself|personal|growth|promotion/.test(
          text
        );
      case 4:
        return /krataii|motivate|inspire|encourage|drive|push|like|empower|enjoy|challenge|care|support|help|protect|guide|listen|understand|smile|happy|joy|cheer|uplift|comfort|learn|grow|improve|progress|develop|dream/.test(
          text
        );
      case 5:
        return /7|project|achievement|motivation|dream|coding|promotion|inspire/.test(
          text
        );
      default:
        return false;
    }
  };

  const checkAnswer = (id: number) => {
    const val = (answers[`a${id}`] || "").trim();
    const correct =
      id === 1 ? val.replace(/\s+/g, "") === "7" : checkKeyword(id, val);

    if (correct) {
      setResult((prev) => ({ ...prev, [`r${id}`]: "✅ Correct!" }));
      if (id < 5) setStage(id + 1);
      else unlockFinal();
      launchGifts();
    } else {
      setResult((prev) => ({
        ...prev,
        [`r${id}`]: `❌ Try again! Hint: ${puzzles[id - 1].hint}`,
      }));
    }
  };

  // ----- เอฟเฟกต์ -----
  const launchGifts = () => {
    const now: Gift[] = Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: -120 - Math.random() * 200,
      rotation: Math.random() * 360,
    }));
    setGifts(now);
    // ลบออกหลังจบแอนิเมชัน
    setTimeout(() => setGifts([]), 2200);
  };

  const playLevelUp = () => {
    try {
      const AudioCtx =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const t0 = audioCtx.currentTime + 0.02;
      const notes = [0, 4, 7, 12, 16, 19];
      const base = 440;
      notes.forEach((semi: number, i: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = base * Math.pow(2, semi / 12);
        gain.gain.setValueAtTime(0.001, t0 + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.09 + 0.35);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t0 + i * 0.09);
        osc.stop(t0 + i * 0.09 + 0.4);
      });
    } catch {}
  };

  const unlockFinal = () => {
    drawConfetti();
    playLevelUp();
    setStage(6);
  };

  const drawConfetti = () => {
    const canvas = confettiCanvas.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const icon = new Image();
    icon.src = "/images/9pokemon_icon.png";

    const particles = Array.from({ length: 160 }).map(() => ({
      x: Math.random() * canvas.width,
      y: -40 - Math.random() * canvas.height * 0.6,
      vx: -2 + Math.random() * 4,
      vy: 2 + Math.random() * 3,
      size: 18 + Math.random() * 18,
      ttl: 90 + Math.random() * 70,
      r: Math.random() * Math.PI,
      spin: -0.05 + Math.random() * 0.1,
    }));

    let running = true;
    const loop = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.spin;
        p.ttl -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.drawImage(icon, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
      if (particles.some((p) => p.ttl > 0)) requestAnimationFrame(loop);
    };
    loop();

    // stop after a while
    setTimeout(() => {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 4000);
  };

  // ----- UI Puzzle -----
  const renderPuzzle = (p: Puzzle) => (
    <div
      key={p.id}
      style={{
        display: stage === p.id ? "flex" : "none",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
        backgroundImage: `url(${p.bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        color: "#fff",
        overflow: "hidden",
      }}
    >
      {/* Layer มืดบาง ๆ เพื่อให้อ่านง่าย */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.4)",
        }}
      />

      {/* Pokémon ลอย */}
      {pokemons.map((pkm, i) => (
        <img
          key={`${pkm.src}-${i}`}
          src={pkm.src}
          alt="pokemon"
          style={{
            position: "absolute",
            bottom: pkm.bottom,
            left: pkm.left,
            width: pkm.size,
            animation: "floatY 3.2s ease-in-out infinite",
            animationDelay: pkm.delay as any,
            pointerEvents: "none",
            filter: "drop-shadow(0 6px 10px rgba(0,0,0,.6))",
          }}
        />
      ))}

      {/* ของขวัญลอยลง */}
      {gifts.map((g) => (
        <img
          key={g.id}
          src="/images/7gift.png"
          alt="gift"
          style={{
            position: "absolute",
            top: g.y,
            left: g.x,
            width: 64,
            transform: `rotate(${g.rotation}deg)`,
            animation: "giftFly 2.1s ease-in-out forwards",
            pointerEvents: "none",
          }}
        />
      ))}

      {/* กล่องปริศนา */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 650,
          padding: 28,
          borderRadius: 18,
          background: "rgba(0,0,0,0.55)",
          border: "1px solid rgba(255,255,255,.25)",
          boxShadow: "0 0 24px rgba(0,255,255,.45)",
          textAlign: "center",
          backdropFilter: "blur(2px)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>🔹 Puzzle {p.id}</h2>
        <p style={{ lineHeight: 1.5 }}>{p.question}</p>

        <input
          type="text"
          name={`a${p.id}`}
          value={answers[`a${p.id}`] || ""}
          onChange={handleChange}
          placeholder="Your answer"
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            border: "2px solid #00ffff",
            width: "80%",
            color: "#fff",
            background: "rgba(0,0,0,0.45)",
            marginTop: 8,
            outline: "none",
          }}
        />

        <div style={{ marginTop: 12 }}>
          <button
            onClick={() => checkAnswer(p.id)}
            style={{
              padding: "10px 20px",
              borderRadius: 12,
              border: "none",
              backgroundColor: "#00ffff",
              color: "#000",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Submit
          </button>
        </div>

        <p style={{ minHeight: 24, margin: "10px 0 0 0" }}>
          {result[`r${p.id}`]}
        </p>
        <p style={{ fontSize: 12, opacity: 0.9, marginTop: 6 }}>
          Example: {p.example}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Confetti Canvas */}
      <canvas
        ref={confettiCanvas}
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />

      {/* ทุกด่าน */}
      {puzzles.map((p) => renderPuzzle(p))}

      {/* หน้าสุดท้าย */}
      {stage === 6 && (
        <div
          style={{
            height: "100vh",
            width: "100vw",
            backgroundImage: `url("/images/8final_card.png")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            position: "relative",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.35)",
            }}
          />
          <div
            style={{
              position: "relative",
              zIndex: 1,
              textAlign: "center",
              maxWidth: 680,
            }}
          >
            <h1 style={{ marginTop: 0 }}>🎉 Happy Birthday Valentin! 🎉</h1>
            <p>
              “Valentin, your potential is infinite – your dreams, your coding,
              your heart, and our journey together make you unstoppable.” 🃏✨
            </p>
            <div style={{ marginTop: 12 }}>
              <button
                onClick={drawConfetti}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  border: "none",
                  backgroundColor: "#00ffff",
                  color: "#000",
                  cursor: "pointer",
                  fontWeight: "bold",
                  marginRight: 8,
                }}
              >
                🎊 Celebrate again
              </button>
              <button
                onClick={playLevelUp}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  border: "none",
                  backgroundColor: "#ffd54f",
                  color: "#000",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                🎶 Play level-up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyframes สำหรับแอนิเมชัน */}
      <style>{`
        @keyframes floatY {
          0% { transform: translateY(0) }
          50% { transform: translateY(-18px) }
          100% { transform: translateY(0) }
        }
        @keyframes giftFly {
          0% { transform: translateY(-120px) scale(0.6) rotate(0deg); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(360px) scale(1) rotate(540deg); opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default App;
