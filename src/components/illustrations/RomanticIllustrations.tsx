import React from 'react';

export const WaxSealedEnvelopeSvg: React.FC<{
  isOpen?: boolean;
  className?: string;
}> = ({ isOpen = false, className = 'w-56 h-44' }) => (
  <svg
    viewBox="0 0 260 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Soft drop shadow */}
    <ellipse cx="130" cy="182" rx="92" ry="10" fill="var(--pink-dusty)" opacity="0.22" />

    {/* Letter peeking out when opened */}
    <g
      style={{
        transform: isOpen ? 'translateY(-28px)' : 'translateY(6px)',
        transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <rect
        x="42"
        y="46"
        width="176"
        height="112"
        rx="10"
        fill="#FFFFFF"
        stroke="var(--pink-rose)"
        strokeWidth="1.5"
      />
      <line x1="68" y1="74" x2="192" y2="74" stroke="var(--pink-baby)" strokeWidth="2" strokeLinecap="round" />
      <line x1="82" y1="90" x2="178" y2="90" stroke="var(--pink-blush)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M130 103c-2.8-3.8-8.5-3.2-10.2 1-1.5 3.6 1.8 7.5 10.2 12.2 8.4-4.7 11.7-8.6 10.2-12.2-1.7-4.2-7.4-4.8-10.2-1z"
        fill="var(--pink-rose)"
      />
    </g>

    {/* Envelope back & pocket */}
    <rect
      x="26"
      y="62"
      width="208"
      height="112"
      rx="14"
      fill="var(--pink-blush)"
      stroke="var(--pink-dusty)"
      strokeWidth="1.5"
    />

    {/* Left & right fold lines */}
    <path
      d="M28 66L130 128L232 66"
      stroke="var(--pink-dusty)"
      strokeWidth="1.3"
      opacity="0.45"
    />
    <path
      d="M28 170L102 114M232 170L158 114"
      stroke="var(--pink-dusty)"
      strokeWidth="1.3"
      opacity="0.45"
    />

    {/* Envelope front bottom flap */}
    <path
      d="M26 160V74L130 132L234 74V160C234 167.7 227.7 174 220 174H40C32.3 174 26 167.7 26 160Z"
      fill="#FFF8FA"
      stroke="var(--pink-dusty)"
      strokeWidth="1.5"
    />

    {/* Top flap */}
    <g
      style={{
        transformOrigin: '130px 62px',
        transform: isOpen ? 'rotateX(165deg)' : 'rotateX(0deg)',
        transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <path
        d="M28 68C28 64.6 30.7 62 34 62H226C229.3 62 232 64.6 232 68L130 130L28 68Z"
        fill="var(--pink-baby)"
        stroke="var(--pink-dusty)"
        strokeWidth="1.5"
      />
    </g>

    {/* Wax heart seal */}
    <g
      style={{
        opacity: isOpen ? 0 : 1,
        transform: isOpen ? 'scale(0.85)' : 'scale(1)',
        transformOrigin: '130px 124px',
        transition: 'opacity 300ms ease, transform 300ms ease',
      }}
    >
      <circle cx="130" cy="124" r="18" fill="var(--pink-dark)" />
      <circle
        cx="130"
        cy="124"
        r="14.5"
        fill="none"
        stroke="var(--pink-baby)"
        strokeWidth="1"
        opacity="0.7"
      />
      <path
        d="M130 119.5c-2.1-2.9-6.6-2.4-7.9.8-1.1 2.7 1.4 5.8 7.9 9.4 6.5-3.6 9-6.7 7.9-9.4-1.3-3.2-5.8-3.7-7.9-.8z"
        fill="#FFF1F5"
      />
    </g>

    {/* Delicate corner sparkles */}
    <path
      d="M44 38L46 43L51 45L46 47L44 52L42 47L37 45L42 43L44 38Z"
      fill="var(--pink-rose)"
    />
    <path
      d="M218 32L219.5 36L223.5 37.5L219.5 39L218 43L216.5 39L212.5 37.5L216.5 36L218 32Z"
      fill="var(--pink-dusty)"
    />
  </svg>
);

export const BirthdayCakeSvg: React.FC<{
  candlesLit: boolean;
  showSmoke?: boolean;
  className?: string;
}> = ({ candlesLit, showSmoke = false, className = 'w-72 h-72' }) => {
  const candleXs = [108, 140, 172];

  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ambient soft glow */}
      <circle cx="140" cy="145" r="112" fill="var(--pink-blush)" opacity="0.55" />

      {/* Pedestal Cake Stand */}
      <ellipse cx="140" cy="242" rx="52" ry="9" fill="var(--pink-baby)" stroke="var(--pink-dusty)" strokeWidth="1.5" />
      <path d="M126 218H154L149 239H131L126 218Z" fill="#FFFFFF" stroke="var(--pink-dusty)" strokeWidth="1.5" />
      <ellipse cx="140" cy="216" rx="94" ry="13" fill="#FFFFFF" stroke="var(--pink-dusty)" strokeWidth="1.6" />

      {/* Bottom Cake Tier */}
      <rect
        x="62"
        y="154"
        width="156"
        height="60"
        rx="14"
        fill="var(--pink-baby)"
        stroke="var(--pink-dusty)"
        strokeWidth="1.6"
      />
      {/* Bottom tier frosting drip */}
      <path
        d="M62 168C62 160 68 154 76 154H204C212 154 218 160 218 168V172C211 178 202 178 196 171C190 179 180 179 174 171C167 179 157 179 151 171C144 179 135 179 129 171C122 179 112 179 106 171C99 179 89 179 83 171C77 178 68 178 62 172V168Z"
        fill="#FFFFFF"
        stroke="var(--pink-dusty)"
        strokeWidth="1.2"
      />
      {/* Delicate pearl piping on bottom tier */}
      {[78, 96, 114, 132, 150, 168, 186, 202].map((cx) => (
        <circle key={cx} cx={cx} cy="206" r="3" fill="#FFF8FA" stroke="var(--pink-rose)" strokeWidth="1" />
      ))}

      {/* Top Cake Tier */}
      <rect
        x="86"
        y="102"
        width="108"
        height="52"
        rx="12"
        fill="var(--pink-blush)"
        stroke="var(--pink-dusty)"
        strokeWidth="1.6"
      />
      {/* Top tier frosting wave */}
      <path
        d="M86 113C86 107 91 102 98 102H182C189 102 194 107 194 113V119C188 125 179 125 174 118C168 125 158 125 152 118C146 125 135 125 129 118C123 125 113 125 107 118C101 125 92 125 86 119V113Z"
        fill="#FFFFFF"
        stroke="var(--pink-dusty)"
        strokeWidth="1.2"
      />

      {/* Little frosting rosebuds & heart on cake */}
      <path
        d="M140 133c-2.2-3-7-2.5-8.4.8-1.2 2.9 1.5 6.1 8.4 9.9 6.9-3.8 9.6-7 8.4-9.9-1.4-3.3-6.2-3.8-8.4-.8z"
        fill="var(--pink-dark)"
      />
      <circle cx="110" cy="189" r="4.5" fill="var(--pink-rose)" />
      <circle cx="140" cy="191" r="4.5" fill="var(--pink-dark)" />
      <circle cx="170" cy="189" r="4.5" fill="var(--pink-rose)" />

      {/* Three Striped Candles */}
      {candleXs.map((cx, index) => (
        <g key={cx}>
          <rect
            x={cx - 5}
            y="66"
            width="10"
            height="36"
            rx="4"
            fill="#FFFFFF"
            stroke="var(--pink-dusty)"
            strokeWidth="1.4"
          />
          <line x1={cx - 4} y1="76" x2={cx + 4} y2="73" stroke="var(--pink-rose)" strokeWidth="2.5" />
          <line x1={cx - 4} y1="86" x2={cx + 4} y2="83" stroke="var(--pink-rose)" strokeWidth="2.5" />
          <line x1={cx - 4} y1="95" x2={cx + 4} y2="92" stroke="var(--pink-rose)" strokeWidth="2.5" />
          {/* Wick */}
          <line x1={cx} y1="66" x2={cx} y2="60" stroke="#694657" strokeWidth="1.6" strokeLinecap="round" />

          {/* Lit Flame */}
          {candlesLit && (
            <g className="animate-candle-flicker" style={{ animationDelay: `${index * 0.22}s` }}>
              <circle cx={cx} cy="50" r="13" fill="#FDE68A" opacity="0.35" />
              <path
                d={`M${cx} 36C${cx + 6} 44 ${cx + 6.5} 53 ${cx} 58C${cx - 6.5} 53 ${cx - 6} 44 ${cx} 36Z`}
                fill="#F59E0B"
              />
              <path
                d={`M${cx} 42C${cx + 3.2} 47 ${cx + 3.4} 52.5 ${cx} 56C${cx - 3.4} 52.5 ${cx - 3.2} 47 ${cx} 42Z`}
                fill="#FEF3C7"
              />
            </g>
          )}

          {/* Smoke wisp after blowing out */}
          {!candlesLit && showSmoke && (
            <path
              d={`M${cx} 58 Q${cx - 5} 48 ${cx + 2} 40 T${cx - 2} 24`}
              stroke="var(--pink-dusty)"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              className="animate-smoke-wisp"
            />
          )}
        </g>
      ))}

      {/* Delicate stars around cake */}
      <path d="M52 92L54 97L59 99L54 101L52 106L50 101L45 99L50 97L52 92Z" fill="var(--pink-rose)" />
      <path d="M230 84L232 89L237 91L232 93L230 98L228 93L223 91L228 89L230 84Z" fill="var(--pink-dusty)" />
    </svg>
  );
};

export const GiftBoxSvg: React.FC<{
  isOpen?: boolean;
  className?: string;
}> = ({ isOpen = false, className = 'w-52 h-52' }) => (
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Shadow */}
    <ellipse cx="120" cy="208" rx="68" ry="10" fill="var(--pink-dusty)" opacity="0.22" />

    {/* Floating hearts when opened */}
    <g
      style={{
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? 'translateY(-18px)' : 'translateY(12px)',
        transition: 'opacity 500ms ease, transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <path
        d="M94 64c-2-2.7-6-2.2-7.2.7-1 2.4 1.2 5.2 7.2 8.4 6-3.2 8.2-6 7.2-8.4-1.2-2.9-5.2-3.4-7.2-.7z"
        fill="var(--pink-dark)"
      />
      <path
        d="M148 52c-1.8-2.4-5.4-2-6.5.6-.9 2.2 1.1 4.6 6.5 7.6 5.4-3 7.4-5.4 6.5-7.6-1.1-2.6-4.7-3-6.5-.6z"
        fill="var(--pink-rose)"
      />
      <path d="M120 34L122 40L128 42L122 44L120 50L118 44L112 42L118 40L120 34Z" fill="var(--pink-dusty)" />
    </g>

    {/* Box Base */}
    <rect
      x="58"
      y="108"
      width="124"
      height="92"
      rx="12"
      fill="var(--pink-blush)"
      stroke="var(--pink-dusty)"
      strokeWidth="1.6"
    />
    {/* Vertical Ribbon on Base */}
    <rect x="110" y="108" width="20" height="92" fill="var(--pink-rose)" />
    <line x1="110" y1="108" x2="110" y2="200" stroke="var(--pink-dark)" strokeWidth="1" opacity="0.4" />
    <line x1="130" y1="108" x2="130" y2="200" stroke="var(--pink-dark)" strokeWidth="1" opacity="0.4" />

    {/* Lid + Bow (lifts & tilts when opened) */}
    <g
      style={{
        transformOrigin: '60px 104px',
        transform: isOpen ? 'translateY(-28px) rotate(-14deg)' : 'translateY(0px) rotate(0deg)',
        transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <rect
        x="48"
        y="86"
        width="144"
        height="26"
        rx="8"
        fill="#FFFFFF"
        stroke="var(--pink-dusty)"
        strokeWidth="1.6"
      />
      <rect x="110" y="86" width="20" height="26" fill="var(--pink-dark)" />
      {/* Ribbon Bow Loops */}
      <path
        d="M120 86C106 62 78 64 82 80C85 90 106 88 120 86Z"
        fill="var(--pink-rose)"
        stroke="var(--pink-dark)"
        strokeWidth="1.4"
      />
      <path
        d="M120 86C134 62 162 64 158 80C155 90 134 88 120 86Z"
        fill="var(--pink-rose)"
        stroke="var(--pink-dark)"
        strokeWidth="1.4"
      />
      <circle cx="120" cy="84" r="7" fill="var(--pink-dark)" />
    </g>
  </svg>
);

export const BotanicalDividerSvg: React.FC<{ className?: string }> = ({
  className = 'w-48 h-8 mx-auto',
}) => (
  <svg
    viewBox="0 0 220 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <line x1="12" y1="16" x2="88" y2="16" stroke="var(--pink-rose)" strokeWidth="1" opacity="0.65" />
    <line x1="132" y1="16" x2="208" y2="16" stroke="var(--pink-rose)" strokeWidth="1" opacity="0.65" />
    <path
      d="M110 10.5c-2.3-3-7-2.5-8.4.8-1.2 2.9 1.5 6.1 8.4 9.9 6.9-3.8 9.6-7 8.4-9.9-1.4-3.3-6.1-3.8-8.4-.8z"
      fill="var(--pink-rose)"
    />
    <circle cx="96" cy="16" r="2.2" fill="var(--pink-dusty)" />
    <circle cx="124" cy="16" r="2.2" fill="var(--pink-dusty)" />
  </svg>
);

export const BalloonSprigSvg: React.FC<{ className?: string }> = ({
  className = 'w-20 h-32',
}) => (
  <svg
    viewBox="0 0 90 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Back balloon */}
    <ellipse cx="56" cy="48" rx="22" ry="27" fill="var(--pink-blush)" stroke="var(--pink-dusty)" strokeWidth="1.4" />
    <path d="M56 75L53 81H59L56 75Z" fill="var(--pink-dusty)" />
    <path d="M56 81C58 100 46 118 48 142" stroke="var(--pink-dusty)" strokeWidth="1.1" strokeLinecap="round" />
    {/* Front balloon */}
    <ellipse cx="34" cy="36" rx="24" ry="30" fill="var(--pink-baby)" stroke="var(--pink-dark)" strokeWidth="1.4" />
    <path d="M25 22C21 26 20 33 21 38" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    <path d="M34 66L31 72H37L34 66Z" fill="var(--pink-dark)" />
    <path d="M34 72C32 94 45 116 42 142" stroke="var(--pink-dark)" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);
