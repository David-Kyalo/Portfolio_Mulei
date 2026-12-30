import * as THREE from 'three'

// A server aisle drawn in one-point perspective for the About hero.
export function mountCorridorScene(canvas, { reducedMotion = false } = {}) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  } catch {
    return () => {}
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

  const scene = new THREE.Scene()
  const fogColor = 0x0f1a16
  scene.background = new THREE.Color(fogColor)
  scene.fog = new THREE.Fog(fogColor, 4, 34)

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 60)
  camera.position.set(0, 1.5, 6)

  const disposables = []
  const keep = (item) => {
    disposables.push(item)
    return item
  }

  const rackGeo = keep(new THREE.BoxGeometry(1.1, 3.4, 1.2))
  const rackMat = keep(new THREE.MeshStandardMaterial({ color: 0x1b2521, metalness: 0.5, roughness: 0.45 }))
  const unitGeo = keep(new THREE.BoxGeometry(0.04, 0.16, 1))
  const unitMat = keep(new THREE.MeshStandardMaterial({ color: 0x2a3631, metalness: 0.4, roughness: 0.5 }))
  const ledGeo = keep(new THREE.BoxGeometry(0.05, 0.035, 0.06))
  const ledMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }))
  const lampGeo = keep(new THREE.BoxGeometry(0.12, 0.04, 1.6))
  const lampMat = keep(new THREE.MeshBasicMaterial({ color: 0xdfeee6 }))
  const floorGeo = keep(new THREE.PlaneGeometry(12, 60))
  const floorMat = keep(new THREE.MeshStandardMaterial({ color: 0x141c19, metalness: 0.6, roughness: 0.3 }))

  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.z = -15
  scene.add(floor)

  const rows = 26
  const unitsPerRack = 12
  const racks = new THREE.InstancedMesh(rackGeo, rackMat, rows * 2)
  const units = new THREE.InstancedMesh(unitGeo, unitMat, rows * 2 * unitsPerRack)
  const leds = new THREE.InstancedMesh(ledGeo, ledMat, rows * 2 * unitsPerRack * 2)
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, 32)
  const matrix = new THREE.Matrix4()
  const green = new THREE.Color(0x7dcea0)
  const amber = new THREE.Color(0xe7a15a)
  const off = new THREE.Color(0x1d2a24)

  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  let rackIndex = 0
  let unitIndex = 0
  let ledIndex = 0
  for (let row = 0; row < rows; row += 1) {
    const z = 6 - row * 1.3
    for (const side of [-1, 1]) {
      racks.setMatrixAt(rackIndex, matrix.makeTranslation(side * 2.6, 1.7, z))
      rackIndex += 1
      for (let u = 0; u < unitsPerRack; u += 1) {
        const y = 0.35 + u * 0.25
        units.setMatrixAt(unitIndex, matrix.makeTranslation(side * 2.04, y, z))
        unitIndex += 1
        for (let l = 0; l < 2; l += 1) {
          leds.setMatrixAt(ledIndex, matrix.makeTranslation(side * 2.03, y, z + 0.36 - l * 0.12))
          const roll = random()
          leds.setColorAt(ledIndex, roll > 0.95 ? amber : roll > 0.55 ? green : off)
          ledIndex += 1
        }
      }
    }
  }
  for (let i = 0; i < 32; i += 1) {
    lamps.setMatrixAt(i, matrix.makeTranslation(i % 2 ? 0.9 : -0.9, 3.7, 5 - Math.floor(i / 2) * 2.4))
  }
  scene.add(racks, units, leds, lamps)

  scene.add(new THREE.AmbientLight(0xcfe3d8, 0.9))
  for (let i = 0; i < 4; i += 1) {
    const light = new THREE.PointLight(i === 2 ? 0x7dcea0 : 0xe6f0ea, 14, 12, 1.6)
    light.position.set(0, 3.2, 4 - i * 6)
    scene.add(light)
  }

  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }
  let frame = 0
  let visible = true

  const render = (time) => {
    eased.x += (pointer.x - eased.x) * 0.04
    eased.y += (pointer.y - eased.y) * 0.04
    const drift = reducedMotion ? 0 : Math.sin(time * 0.00012) * 1.4
    camera.position.set(eased.x * 0.35, 1.5 - eased.y * 0.12, 5 + drift)
    camera.lookAt(eased.x * 0.6, 1.7, -20)
    renderer.render(scene, camera)
  }

  const loop = (time) => {
    frame = 0
    if (!visible || reducedMotion) return
    render(time)
    frame = requestAnimationFrame(loop)
  }

  const resize = () => {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    render(performance.now())
  }

  const onPointer = (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !frame && !reducedMotion) frame = requestAnimationFrame(loop)
  })
  const resizeObserver = new ResizeObserver(resize)
  resize()
  observer.observe(canvas)
  resizeObserver.observe(canvas)
  window.addEventListener('pointermove', onPointer)

  return () => {
    visible = false
    cancelAnimationFrame(frame)
    observer.disconnect()
    resizeObserver.disconnect()
    window.removeEventListener('pointermove', onPointer)
    disposables.forEach((item) => item.dispose())
    ;[racks, units, leds, lamps].forEach((mesh) => mesh.dispose())
    renderer.dispose()
  }
}
