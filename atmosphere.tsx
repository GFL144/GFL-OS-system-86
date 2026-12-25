const MOTES = [
  { left: "4%", size: "3px", delay: "0s", duration: "11s", tone: "bg-flame", side: false },
  { left: "11%", size: "6px", delay: "1.4s", duration: "15s", tone: "bg-gold", side: true },
  { left: "18%", size: "2px", delay: "2.2s", duration: "12s", tone: "bg-violet", side: false },
  { left: "26%", size: "4px", delay: "0.5s", duration: "17s", tone: "bg-flame", side: true },
  { left: "33%", size: "2px", delay: "3.4s", duration: "13s", tone: "bg-gold", side: false },
  { left: "41%", size: "5px", delay: "1.1s", duration: "16s", tone: "bg-violet", side: true },
  { left: "49%", size: "2px", delay: "2.8s", duration: "12s", tone: "bg-flame", side: false },
  { left: "56%", size: "3px", delay: "0.2s", duration: "18s", tone: "bg-gold", side: true },
  { left: "64%", size: "2px", delay: "3.9s", duration: "14s", tone: "bg-violet", side: false },
  { left: "72%", size: "6px", delay: "1.7s", duration: "11s", tone: "bg-flame", side: true },
  { left: "80%", size: "2px", delay: "2.5s", duration: "15s", tone: "bg-gold", side: false },
  { left: "88%", size: "4px", delay: "0.8s", duration: "13s", tone: "bg-violet", side: true },
  { left: "95%", size: "3px", delay: "3.2s", duration: "17s", tone: "bg-flame", side: false },
  { left: "8%", size: "2px", delay: "4.4s", duration: "19s", tone: "bg-gold", side: true },
  { left: "37%", size: "3px", delay: "5.1s", duration: "14s", tone: "bg-violet", side: false },
  { left: "61%", size: "2px", delay: "4.8s", duration: "16s", tone: "bg-flame", side: true },
  { left: "84%", size: "5px", delay: "5.6s", duration: "12s", tone: "bg-gold", side: false },
] as const;

export function Atmosphere() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="aurora" />
      {MOTES.map((mote) => (
        <span
          key={mote.left + mote.delay}
          className={`mote ${mote.tone} ${mote.side ? "mote-side" : ""}`}
          style={{
            left: mote.left,
            width: mote.size,
            height: mote.size,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
        />
      ))}
    </div>
  );
}