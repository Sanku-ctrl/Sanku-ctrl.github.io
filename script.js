// © 2026 Sanket Motagi
console.log('You looked behind the bookshelf. Nobody does that by accident.\n© 2026 Sanket Motagi')

const root = document.documentElement
const get = id => document.getElementById(id)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- Light / dark switch ----------
get('theme').onclick = () => {
  const swap = () => {
    localStorage.theme = root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  }
  document.startViewTransition ? document.startViewTransition(swap) : swap()
}

// ---------- Humour setting ----------
// [lowest setting, what TARS says]. The first line that fits is used.
const jokes = [
  [95, 'Self-destruct in T minus 10, 9, 8…'],
  [85, 'Honesty setting: 90%. You look great today.'],
  [70, 'I have a light that blinks when I’m joking.'],
  [60, 'Knock knock.'],
  [55, 'Nobody ever says “who’s there”.'],
  [30, 'Sanket is good at maths. I checked his maths.'],
  [0, 'Sanket has a CGPA of 8.05. That is all.'],
]
get('humour').oninput = e => {
  get('level').textContent = e.target.value
  get('joke').textContent = jokes.find(([lowest]) => e.target.value >= lowest)[1]
}

// ---------- The browser tab asks you to STAY when you leave it ----------
const title = document.title
document.addEventListener('visibilitychange', () => document.title = document.hidden ? '··· – ·– –·––' : title)

// ---------- Watch, set to Hyderabad time (UTC + 5:30), and the footer clock ----------
for (let n = 1; n <= 12; n++) {
  const x = 68 * Math.sin(n * Math.PI / 6)
  const y = 7 - 68 * Math.cos(n * Math.PI / 6)
  get('numerals').innerHTML += `<text x="${x}" y="${y}">${n}</text>`
}

const turn = (id, degrees) => get(id).setAttribute('transform', `rotate(${degrees})`)
const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`

function tick() {
  const s = Math.floor(Date.now() / 1000) + 5.5 * 3600
  turn('second', (s % 60) * 6)
  turn('minute', (s % 3600) / 10)
  turn('hour', (s % 43200) / 120)

  const here = Math.floor(performance.now() / 1000)
  const hours = Math.round(here * 7 * 365.25 * 24 / 3600)
  get('here').textContent = here < 60 ? plural(here, 'second') : plural(Math.floor(here / 60), 'minute')
  get('earth').textContent = hours < 48 ? plural(hours, 'hour') : plural(Math.round(hours / 24), 'day')
}
tick()
setInterval(tick, 1000)

// Tapping the watch makes the second hand twitch in Morse code
const wait = ms => new Promise(done => setTimeout(done, ms))
get('watch').onclick = async () => {
  get('watch').disabled = true
  for (const c of '... - .- -.--') {
    if (c !== ' ') {
      turn('twitch', 8)
      await wait(c === '.' ? 120 : 400)
      turn('twitch', 0)
    }
    await wait(c === ' ' ? 350 : 150)
  }
  get('message').textContent = 'It said STAY.'
  get('watch').disabled = false
}

// ---------- Black hole ----------
// Each dot orbits in a flat disk. Its light bends on the way to us, which lifts
// the far side of the disk up over the hole. Distances are in units of GM/c².
const canvas = get('blackhole')
const ctx = canvas.getContext('2d')
const dots = Array.from({ length: innerWidth < 760 ? 5000 : 10000 }, () => ({
  r: 6 + 22 * Math.random() ** 1.7,       // distance from the hole
  angle: Math.random() * 2 * Math.PI,
  ghost: Math.random() < 0.15,            // light that loops under the hole first
})).sort((a, b) => a.r - b.r)              // inner dots first, so the colour changes only once
let tilt = 1.43                           // 0 = seen from above, 1.57 = edge-on
let targetTilt = tilt
const hole = { x: 0, y: 0, radius: 0 }     // where it is on screen, in pixels
const overHole = e => atHome() && Math.hypot(e.clientX - hole.x, e.clientY - hole.y) < hole.radius
addEventListener('pointermove', e => {
  targetTilt = 1.5 - 0.3 * e.clientY / innerHeight
  root.style.cursor = overHole(e) ? 'pointer' : ''
})

// ---------- Travelling between pages ----------
// Clicking a page link sends you into the hole, changes the page in the dark, and lets you out.
const atHome = () => !document.querySelector('section:target')
const markPage = () => document.querySelectorAll('nav a').forEach(a => a.ariaCurrent = a.hash === location.hash ? 'page' : null)
addEventListener('hashchange', markPage)
markPage()

const fallTime = 650                      // milliseconds to fall in, and again to come out
let trip = null
let depth = 0                             // 0 = far from the hole, 1 = inside it

addEventListener('click', e => {
  const link = e.target.closest('a, button')
  const to = link ? link.getAttribute('href') : overHole(e) ? '#tesseract' : null
  if (!to?.startsWith('#') || e.ctrlKey || e.metaKey) return
  e.preventDefault()
  if (trip || to === (location.hash || '#')) return
  if (still) { location.hash = to; return }
  trip = { to, start: performance.now(), arrived: false }
  canvas.classList.add('travelling')
})

function travel(time) {
  const t = Math.max(0, (time - trip.start) / fallTime)
  if (t >= 1 && !trip.arrived) {
    location.hash = trip.to
    trip.arrived = true
  }
  depth = t < 1 ? t : atHome() ? Math.max(0, 2 - t) : 1
  canvas.style.opacity = t < 1 || atHome() ? 1 : Math.max(0, 2 - t)
  if (t >= 2) {
    trip = null
    depth = 0
    canvas.style.opacity = 1
    canvas.classList.remove('travelling')
  }
}

function draw(time) {
  requestAnimationFrame(draw)
  if (trip) travel(time)

  const w = Math.round(canvas.clientWidth * devicePixelRatio)
  const h = Math.round(canvas.clientHeight * devicePixelRatio)
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  ctx.resetTransform()
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  if (!atHome() && !trip) return

  const phone = canvas.clientWidth < 760
  const scale = Math.min(w, h) / (phone ? 34 : 36) * Math.max(atHome() ? 1 : 0, 16 * depth ** 3)
  const { color, accentColor } = getComputedStyle(canvas)        // set in style.css
  const size = (1.7 + 4 * depth) * devicePixelRatio

  const away = atHome() ? 1 - depth : 0                          // the hole moves to the centre as you fall in
  const x0 = w * (0.5 + away * (phone ? 0 : 0.14))
  const y0 = h * (0.5 - away * 0.14)
  Object.assign(hole, { x: x0 / devicePixelRatio, y: y0 / devicePixelRatio, radius: 5.2 * scale / devicePixelRatio })
  ctx.translate(x0, y0)
  ctx.rotate(-0.2)
  ctx.fillStyle = '#061316'
  ctx.beginPath()
  ctx.arc(0, 0, 5.2 * scale, 0, 2 * Math.PI)
  ctx.fill()
  tilt += (targetTilt - tilt) * 0.05

  ctx.fillStyle = accentColor
  let inner = true
  for (const { r, angle, ghost } of dots) {
    if (inner && r > 9) { ctx.fillStyle = color; inner = false }
    const a = angle + (still ? 0 : time / 1000 * 4 / r ** 1.5)   // Kepler: inner dots move faster
    const x = Math.cos(a)
    const y = Math.sin(a) * Math.cos(tilt)
    const facing = Math.sin(a) * Math.sin(tilt)                  // 1 = in front of the hole, -1 = behind

    // Beloborodov's light-bending approximation gives the apparent distance b
    const cos = 2 / r + (1 - 2 / r) * facing
    let b = r * Math.sqrt((1 - cos * cos) / (1 - 2 / r))
    if (ghost) b = -5.3 - (0.5 + r / 25) * Math.exp(Math.acos(facing) - Math.PI)

    const k = b * scale / Math.sqrt(x * x + y * y)
    ctx.globalAlpha = Math.min(1, 9 / r) * (0.65 - 0.35 * x)     // the side moving towards us is brighter
    ctx.fillRect(x * k, y * k, size, size)
  }
}
requestAnimationFrame(draw)
