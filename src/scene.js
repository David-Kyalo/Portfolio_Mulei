import * as THREE from 'three'

export function mountSystemScene(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
  camera.position.set(0, 0.15, 7.2)

  const group = new THREE.Group()
  scene.add(group)

  const shell = new THREE.MeshStandardMaterial({
    color: 0x1c2421,
    metalness: 0.55,
    roughness: 0.38,
  })
  const face = new THREE.MeshStandardMaterial({
    color: 0x121816,
    metalness: 0.2,
    roughness: 0.55,
  })
  const accent = new THREE.MeshStandardMaterial({
    color: 0xd7dde4,
    metalness: 0.7,
    roughness: 0.25,
  })

  const rack = new THREE.Group()
  for (let i = 0; i < 5; i += 1) {
    const unit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.38, 1.15), i % 2 ? face : shell)
    unit.position.y = 1.05 - i * 0.48
    rack.add(unit)

    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshStandardMaterial({
        color: i === 2 ? 0xe7a15a : 0x7dcea0,
        emissive: i === 2 ? 0xe7a15a : 0x3f8f68,
        emissiveIntensity: 1.4,
      }),
    )
    light.position.set(-0.95, unit.position.y, 0.6)
    rack.add(light)
  }

  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.7, 1.25), accent)
  const railR = railL.clone()
  railL.position.x = -1.28
  railR.position.x = 1.28
  rack.add(railL, railR)
  group.add(rack)

  const nodes = new THREE.Group()
  const nodeGeo = new THREE.IcosahedronGeometry(0.16, 0)
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    metalness: 0.15,
    roughness: 0.4,
  })
  const positions = [
    [-2.1, 1.3, 0.4],
    [2.15, 0.9, -0.2],
    [-1.8, -1.35, 0.6],
    [1.9, -1.2, 0.3],
    [0.2, 1.85, -0.8],
  ]
  positions.forEach(([x, y, z]) => {
    const node = new THREE.Mesh(nodeGeo, nodeMat)
    node.position.set(x, y, z)
    nodes.add(node)
  })
  group.add(nodes)

  const lineMat = new THREE.LineBasicMaterial({ color: 0x8aa399, transparent: true, opacity: 0.55 })
  positions.forEach(([x, y, z]) => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0.2),
      new THREE.Vector3(x, y, z),
    ])
    group.add(new THREE.Line(geometry, lineMat))
  })

  scene.add(new THREE.AmbientLight(0xf4f1ea, 0.7))
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(3, 4, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x9ec4b4, 0.8)
  rim.position.set(-4, -1, 2)
  scene.add(rim)

  let frame = 0
  let running = true
  let visible = true
  const pointer = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }

  const resize = () => {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = width < 520 ? 9.4 : 7.2
    camera.updateProjectionMatrix()
  }

  const draw = (time) => {
    if (!running) return
    frame = requestAnimationFrame(draw)
    if (!visible) return
    target.x += (pointer.x - target.x) * 0.04
    target.y += (pointer.y - target.y) * 0.04
    if (!reducedMotion) {
      group.rotation.y = Math.sin(time * 0.00025) * 0.28 + target.x * 0.35
      group.rotation.x = -0.08 + target.y * 0.18
      nodes.rotation.y = time * 0.00015
    }
    renderer.render(scene, camera)
  }

  const onPointer = (event) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  observer.observe(canvas)

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  resize()
  canvas.addEventListener('pointermove', onPointer)
  frame = requestAnimationFrame(draw)

  return () => {
    running = false
    cancelAnimationFrame(frame)
    observer.disconnect()
    resizeObserver.disconnect()
    canvas.removeEventListener('pointermove', onPointer)
    renderer.dispose()
    shell.dispose()
    face.dispose()
    accent.dispose()
    nodeGeo.dispose()
    nodeMat.dispose()
    lineMat.dispose()
  }
}
