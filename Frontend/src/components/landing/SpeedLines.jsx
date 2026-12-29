// Each line starts outside the screen and gets thinner towards the middle.
// angle: direction in degrees, width: thickness outside, end: how close it gets to the middle.
const LINES = [
  { angle: 8, width: 16, end: 420 },
  { angle: 14, width: 5, end: 520 },
  { angle: 31, width: 22, end: 460 },
  { angle: 35, width: 6, end: 400 },
  { angle: 52, width: 10, end: 380 },
  { angle: 78, width: 18, end: 360 },
  { angle: 97, width: 6, end: 330 },
  { angle: 118, width: 20, end: 400 },
  { angle: 123, width: 6, end: 340 },
  { angle: 146, width: 14, end: 430 },
  { angle: 163, width: 7, end: 480 },
  { angle: 181, width: 18, end: 450 },
  { angle: 198, width: 6, end: 400 },
  { angle: 212, width: 24, end: 380 },
  { angle: 216, width: 6, end: 330 },
  { angle: 220, width: 5, end: 420 },
  { angle: 241, width: 9, end: 290 },
  { angle: 259, width: 24, end: 270 },
  { angle: 264, width: 5, end: 320 },
  { angle: 283, width: 8, end: 280 },
  { angle: 297, width: 24, end: 300 },
  { angle: 301, width: 6, end: 260 },
  { angle: 305, width: 5, end: 340 },
  { angle: 326, width: 18, end: 380 },
  { angle: 330, width: 6, end: 330 },
  { angle: 347, width: 12, end: 450 },
]

function SpeedLines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="-800 -500 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full fill-ink"
    >
      {LINES.map((line) => (
        <polygon
          key={line.angle}
          points={`${line.end},0 1400,${-line.width} 1400,${line.width}`}
          transform={`rotate(${line.angle})`}
        />
      ))}
    </svg>
  )
}

export default SpeedLines
