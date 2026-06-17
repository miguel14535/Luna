import { useEffect, useRef, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string;
  shape: 'heart' | 'star' | 'circle';
}

const COLORS = ['#c084fc', '#f472b6', '#67e8f9', '#818cf8', '#f9a8d4', '#a5f3fc'];

function createParticle(id: number): Particle {
  return {
    id,
    x: Math.random() * 100,
    y: Math.random() * 100 + 100,
    size: Math.random() * 14 + 6,
    speedX: (Math.random() - 0.5) * 0.3,
    speedY: -(Math.random() * 0.4 + 0.15),
    opacity: Math.random() * 0.6 + 0.3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: ['heart', 'star', 'circle'][Math.floor(Math.random() * 3)] as Particle['shape'],
  };
}

function HeartShape({ size, color, opacity }: { size: number; color: string; opacity: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ opacity }}>
      <path
        d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
        fill={color}
      />
    </svg>
  );
}

function StarShape({ size, color, opacity }: { size: number; color: string; opacity: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ opacity }}>
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={color}
      />
    </svg>
  );
}

function Canvas() {
  const [particles, setParticles] = useState<Particle[]>(() =>
    Array.from({ length: 22 }, (_, i) => createParticle(i))
  );

  useEffect(() => {
    let raf: number;
    let counter = 22;

    const tick = () => {
      setParticles(prev =>
        prev
          .map(p => ({
            ...p,
            x: p.x + p.speedX,
            y: p.y + p.speedY,
          }))
          .filter(p => p.y > -10)
          .concat(
            prev.filter(p => p.y <= -10).map(() => createParticle(counter++))
          )
      );
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }}
        >
          {p.shape === 'heart' && <HeartShape size={p.size} color={p.color} opacity={p.opacity} />}
          {p.shape === 'star' && <StarShape size={p.size} color={p.color} opacity={p.opacity} />}
          {p.shape === 'circle' && (
            <div
              style={{
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                background: p.color,
                opacity: p.opacity,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function PhotoFrame({
  src,
  alt,
  tilt,
  label,
}: {
  src: string;
  alt: string;
  tilt: string;
  label: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="relative group cursor-pointer"
      style={{
        transform: hovered ? 'rotate(0deg) scale(1.04)' : tilt,
        transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="rounded-2xl overflow-hidden shadow-2xl"
        style={{
          border: '3px solid transparent',
          background: 'linear-gradient(#0f0520, #0f0520) padding-box, linear-gradient(135deg, #c084fc, #f472b6, #67e8f9) border-box',
          padding: '4px',
        }}
      >
        <div className="rounded-xl overflow-hidden relative" style={{ width: 260, height: 340 }}>
          {imgError ? (
            <div
              className="w-full h-full flex flex-col items-center justify-center gap-3"
              style={{
                background: 'linear-gradient(135deg, rgba(192,132,252,0.15), rgba(244,114,182,0.15), rgba(103,232,249,0.15))',
              }}
            >
              <HeartShape size={40} color="#f472b6" opacity={0.5} />
              <span className="text-xs tracking-widest uppercase" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {label}
              </span>
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              className="w-full h-full object-cover object-top"
              style={{ filter: hovered ? 'brightness(1.05)' : 'brightness(0.9)' }}
              onError={() => setImgError(true)}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to top, rgba(139,92,246,0.35) 0%, transparent 60%)',
            }}
          />
          <div className="absolute bottom-3 left-3 right-3">
            <span
              className="text-white text-sm font-light tracking-widest uppercase"
              style={{ fontFamily: "'Raleway', sans-serif", textShadow: '0 1px 8px rgba(0,0,0,0.7)' }}
            >
              {label}
            </span>
          </div>
        </div>
      </div>
      <div
        className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 -z-10 blur-xl transition-opacity duration-500"
        style={{ background: 'linear-gradient(135deg, #c084fc, #f472b6, #67e8f9)' }}
      />
    </div>
  );
}

const messages = [
  {
    icon: '◆',
    title: 'Teus olhos',
    text: 'São como universos inteiros — cada vez que te olho, me perco e não quero ser encontrado.',
    color: '#c084fc',
  },
  {
    icon: '◆',
    title: 'Teu sorriso',
    text: 'É a coisa mais bonita que já vi. Consegue iluminar qualquer lugar escuro que eu esteja.',
    color: '#f472b6',
  },
  {
    icon: '◆',
    title: 'Teu Humor',
    text: 'quando vc fica rindo das minhas brincedeiras',
    color: '#67e8f9',
  },
  {
    icon: '◆',
    title: 'Teu jeito',
    text: 'Único, especial, mágico. Não existe ninguém como você em todo esse universo.',
    color: '#818cf8',
  },
];

function MessageCard({ icon, title, text, color, index }: typeof messages[0] & { index: number }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative rounded-2xl p-6 overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(12px)',
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translateY(0)'
          : index % 2 === 0
          ? 'translateY(30px)'
          : 'translateY(-30px)',
        transition: `opacity 0.7s ease ${index * 0.15}s, transform 0.7s ease ${index * 0.15}s`,
      }}
    >
      <div
        className="absolute top-0 left-0 w-1 h-full rounded-l-2xl"
        style={{ background: color }}
      />
      <div className="pl-3">
        <div className="flex items-center gap-2 mb-2">
          <span style={{ color, fontSize: 10 }}>{icon}</span>
          <h3
            className="text-lg font-semibold"
            style={{ color, fontFamily: "'Raleway', sans-serif" }}
          >
            {title}
          </h3>
        </div>
        <p
          className="text-sm leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.75)', fontFamily: "'Raleway', sans-serif" }}
        >
          {text}
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="min-h-screen relative"
      style={{
        background: 'linear-gradient(160deg, #0f0520 0%, #0a0a1a 35%, #041520 70%, #0a0520 100%)',
        fontFamily: "'Raleway', sans-serif",
      }}
    >
      <Canvas />

      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 500,
            height: 500,
            top: '-10%',
            left: '-10%',
            background: 'radial-gradient(circle, rgba(192,132,252,0.12) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 400,
            height: 400,
            top: '30%',
            right: '-5%',
            background: 'radial-gradient(circle, rgba(103,232,249,0.10) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 350,
            height: 350,
            bottom: '10%',
            left: '20%',
            background: 'radial-gradient(circle, rgba(244,114,182,0.10) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10">
        {/* HERO */}
        <section
          ref={heroRef}
          className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
        >
          <div
            className="mb-6 text-xs tracking-[0.4em] uppercase"
            style={{ color: 'rgba(103,232,249,0.7)' }}
          >
            uma mensagem especial para
          </div>

          <h1
            className="mb-4 leading-none select-none"
            style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: 'clamp(72px, 15vw, 140px)',
              background: 'linear-gradient(135deg, #c084fc 0%, #f472b6 40%, #67e8f9 80%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 40px rgba(192,132,252,0.4))',
              letterSpacing: '0.12em',
            }}
          >
            {'Luna'.split('').map((letter, i) => (
              <span key={i} style={{ display: 'inline-block' }}>{letter}</span>
            ))}
          </h1>

          <div
            className="mb-10 text-sm tracking-[0.35em] uppercase"
            style={{ color: 'rgba(244,114,182,0.6)' }}
          >
            meu be &nbsp;◆&nbsp; meu tudo
          </div>

          <p
            className="max-w-xl text-base leading-loose"
            style={{ color: 'rgba(255,255,255,0.55)', letterSpacing: '0.02em' }}
          >
            Algumas pessoas chegam na nossa vida e mudam tudo — você foi assim.
            Silenciosa como a lua, brilhante como estrelas.
          </p>

          <div className="mt-16 flex gap-3 flex-wrap justify-center">
            {['#c084fc', '#f472b6', '#67e8f9', '#818cf8'].map((c, i) => (
              <div
                key={i}
                className="rounded-full"
                style={{
                  width: 8,
                  height: 8,
                  background: c,
                  boxShadow: `0 0 12px ${c}`,
                  animation: `pulse 2s ease-in-out ${i * 0.3}s infinite`,
                }}
              />
            ))}
          </div>

          <div
            className="mt-16 animate-bounce"
            style={{ color: 'rgba(255,255,255,0.2)', fontSize: 24 }}
          >
            ↓
          </div>
        </section>

        {/* PHOTOS */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <p
                className="text-xs tracking-[0.4em] uppercase mb-3"
                style={{ color: 'rgba(103,232,249,0.6)' }}
              >
                ela que ilumina
              </p>
              <h2
                className="text-3xl md:text-4xl"
                style={{
                  fontFamily: "'Dancing Script', cursive",
                  color: 'white',
                  filter: 'drop-shadow(0 0 20px rgba(244,114,182,0.4))',
                }}
              >
                A mais linda do universo
              </h2>
            </div>

            <div className="flex flex-col md:flex-row gap-12 items-center justify-center">
              <PhotoFrame
                src="/WhatsApp_Image_2026-06-17_at_11.53.22_(1).jpeg"
                alt="Luna"
                tilt="rotate(-3deg)"
                label="meu be"
              />
              <div className="hidden md:flex flex-col items-center gap-4">
                <div
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    fontSize: 56,
                    background: 'linear-gradient(135deg, #f472b6, #c084fc)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  &
                </div>
              </div>
              <PhotoFrame
                src="/WhatsApp_Image_2026-06-17_at_11.53.22.jpeg"
                alt="Luna"
                tilt="rotate(3deg)"
                label="luna"
              />
            </div>
          </div>
        </section>

        {/* MESSAGES */}
        <section className="py-20 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-14">
              <p
                className="text-xs tracking-[0.4em] uppercase mb-3"
                style={{ color: 'rgba(192,132,252,0.6)' }}
              >
                o que sinto por você
              </p>
              <h2
                className="text-3xl md:text-4xl"
                style={{
                  fontFamily: "'Dancing Script', cursive",
                  color: 'white',
                  filter: 'drop-shadow(0 0 20px rgba(192,132,252,0.4))',
                }}
              >
                Em palavras que nunca bastam
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {messages.map((m, i) => (
                <MessageCard key={i} {...m} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* FINAL LETTER */}
        <section className="py-24 px-4">
          <div className="max-w-xl mx-auto">
            <div
              className="rounded-3xl p-8 md:p-12 text-center relative overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(244,114,182,0.4) 0%, transparent 70%)',
                }}
              />
              <div className="relative z-10">
                <div
                  className="text-4xl mb-8"
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    background: 'linear-gradient(135deg, #c084fc, #f472b6, #67e8f9)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 0 20px rgba(192,132,252,0.5))',
                  }}
                >
                  Para o meu be
                </div>

                <p
                  className="text-sm leading-8 mb-6"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                >
                  Luna, você é daquelas pessoas raras que a gente encontra e pensa
                  <em style={{ color: '#f9a8d4' }}> "é ela"</em>. Sua leveza, seu
                  jeito de ser, cada detalhe seu me encanta de um jeito que não
                  consigo explicar com palavras.
                </p>

                <p
                  className="text-sm leading-8 mb-8"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                >
                  Quero estar perto quando você rir, quando precisar, quando
                  o dia tiver cinza. Ser o teu lugar seguro, assim como você
                  é o meu.
                </p>

                <div
                  className="text-2xl"
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    color: '#f472b6',
                    filter: 'drop-shadow(0 0 12px rgba(244,114,182,0.5))',
                  }}
                >
                  Com todo o meu carinho,
                  <br />
                  <span style={{ color: '#c084fc' }}>sempre.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-10 text-center">
          <div
            className="text-xs tracking-widest uppercase"
            style={{ color: 'rgba(255,255,255,0.2)' }}
          >
            feito com amor &nbsp;◆&nbsp; só pra você, be
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.5); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
