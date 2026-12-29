const SLOT_ROWS = [470, 560, 650]
const SLOT_COLUMNS = [0, 1, 2, 3, 4, 5, 6]

// A small paper tag that shows who added the item.
function NameTag({ x, y, angle, name }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0 L22 -27 H142 V27 H22 Z" fill="#ffffff" />
      <circle cx="24" cy="0" r="6" fill="#0c140f" />
      <text x="86" y="11" textAnchor="middle" fontSize="31" fill="#0c140f" className="font-display">
        {name}
      </text>
    </g>
  )
}

// The big drawing on the landing page. Shapes drawn later sit on top of earlier ones.
function BasketArt({ className }) {
  return (
    <svg
      viewBox="0 0 900 860"
      role="img"
      aria-label="A shopping basket full of groceries, each tagged with a roommate's name"
      className={className}
    >
      <g transform="rotate(-9 450 450)">
        {/* Handle */}
        <path d="M110 420 C110 40 790 40 790 420" fill="none" stroke="#0c140f" strokeWidth="34" />

        {/* Bread */}
        <g transform="rotate(-24 200 260)">
          <rect x="140" y="40" width="112" height="420" rx="56" fill="#d98a3d" />
          <path d="M205 40 Q252 44 252 96 V404 Q252 456 205 460 Q226 250 205 40" fill="#b0652a" />
          <path
            d="M162 120 l62 34 M162 190 l62 34 M162 260 l62 34"
            stroke="#ffe0ae"
            strokeWidth="13"
            strokeLinecap="round"
          />
        </g>

        {/* Cereal box */}
        <g transform="rotate(9 640 250)">
          <path d="M530 90 H720 V460 H530 Z" fill="#f0452e" />
          <path d="M720 90 L768 118 V460 H720 Z" fill="#b32a1c" />
          <circle cx="625" cy="265" r="66" fill="#ffffff" />
          <circle cx="625" cy="265" r="42" fill="none" stroke="#ffc629" strokeWidth="21" />
          <text x="625" y="168" textAnchor="middle" fontSize="60" fill="#ffffff" className="font-display">
            LOOPS
          </text>
        </g>

        {/* Milk */}
        <g transform="rotate(-5 390 230)">
          <path d="M296 150 L326 70 H456 L486 150 Z" fill="#dfeaf5" />
          <path d="M326 40 H456 V74 H326 Z" fill="#1c62d1" />
          <path d="M296 150 H438 V470 H296 Z" fill="#ffffff" />
          <path d="M438 150 H486 V470 H438 Z" fill="#c3d4e6" />
          <path d="M296 285 Q332 255 367 285 T438 285 V470 H296 Z" fill="#1c62d1" />
          <path d="M438 285 L486 270 V470 H438 Z" fill="#134a9f" />
          <text x="367" y="236" textAnchor="middle" fontSize="60" fill="#1c62d1" className="font-display">
            MILK
          </text>
        </g>

        {/* Lettuce */}
        <path
          d="M95 440 C55 370 120 320 158 340 C170 285 250 285 268 335 C325 325 348 390 312 440 Z"
          fill="#a6dc4b"
        />
        <path
          d="M205 440 V350 M205 400 L160 365 M205 400 L255 362"
          stroke="#6fa827"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />

        {/* Tomatoes */}
        <circle cx="505" cy="378" r="62" fill="#f0452e" />
        <path d="M548 333 A62 62 0 0 1 505 440 A90 90 0 0 0 548 333" fill="#b32a1c" />
        <path d="M505 330 l-26 -14 M505 330 l26 -14 M505 330 v-26" stroke="#1e5a2c" strokeWidth="10" strokeLinecap="round" />

        {/* Bananas */}
        <path d="M600 410 C700 420 775 355 788 262 L812 266 C826 380 740 480 610 470 Z" fill="#ffe14d" />
        <path d="M604 440 C715 446 795 380 812 268 C826 380 740 480 610 470 Z" fill="#e0ab17" />

        {/* Basket */}
        <path d="M88 415 H812 L738 770 Q730 810 690 810 H210 Q170 810 162 770 Z" fill="#ffc629" />
        <path d="M664 415 H812 L738 770 Q730 810 690 810 H614 Z" fill="#e59f0c" />
        {SLOT_ROWS.map((y, row) =>
          SLOT_COLUMNS.map((column) => (
            <rect
              key={y + '-' + column}
              x={165 + row * 17 + column * (84 - row * 5)}
              y={y + 25}
              width={48 - row * 3}
              height="62"
              rx="14"
              fill="#0c140f"
            />
          )),
        )}
        <rect x="58" y="392" width="784" height="74" rx="26" fill="#ffd75e" />
        <path d="M58 440 H842 Q842 466 816 466 H84 Q58 466 58 440" fill="#e59f0c" />

        <NameTag x={318} y={345} angle={-14} name="Sam" />
        <NameTag x={655} y={225} angle={16} name="Alex" />
        <NameTag x={95} y={225} angle={-30} name="Priya" />
      </g>
    </svg>
  )
}

export default BasketArt
