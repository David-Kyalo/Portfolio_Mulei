// Contour-like lines traced in a 1024 x 768 frame, one group per corner.
const upper = [
  [[-20, 192], [60, 143], [120, 124], [180, 113], [230, 92], [265, 60], [325, -18]],
  [[-20, 250], [50, 200], [100, 170], [160, 153], [230, 142], [280, 118], [320, 80], [350, 38], [395, -15]],
  [[-20, 330], [40, 292], [100, 240], [150, 207], [210, 191], [270, 186], [330, 168], [375, 132], [420, 80], [465, 37], [550, -14]],
]
const lower = [
  [[350, 785], [440, 715], [520, 660], [600, 613], [660, 570], [720, 518], [780, 487], [850, 467], [910, 440], [960, 400], [1040, 310]],
  [[550, 785], [620, 730], [680, 677], [730, 617], [780, 560], [830, 527], [900, 505], [960, 480], [1040, 415]],
  [[630, 785], [700, 730], [760, 660], [810, 600], [860, 566], [920, 547], [980, 530], [1040, 500]],
]

// Catmull-Rom spline through the points, written as cubic Béziers.
function smooth(points) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))]
  let d = `M${points[0].join(' ')}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${[...c1, ...c2, ...p2].map((n) => n.toFixed(1)).join(' ')}`
  }
  return d
}

const groups = [
  { name: 'upper', box: '0 0 560 340', align: 'xMinYMin meet', paths: upper.map(smooth) },
  { name: 'lower', box: '340 300 684 468', align: 'xMaxYMax meet', paths: lower.map(smooth) },
]

export default function HeroWaves() {
  return groups.map(({ name, box, align, paths }) => (
    <svg key={name} className={`hero-waves hero-waves-${name}`} viewBox={box} preserveAspectRatio={align} aria-hidden="true">
      {paths.map((d) => <path key={d} d={d} pathLength="1" />)}
    </svg>
  ))
}
