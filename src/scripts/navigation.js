function setupNavigation() {
  // One mounted scene and player, with independent, bookmarkable views.
  const root = document.body,
    nav = document.querySelector('nav')
  const plate = $('plate'),
    convoy = $('convoy'),
    banner = document.querySelector('.carriage')
  const profile = document.querySelector('.bio'),
    pages = $('pages')
  const links = [...nav.querySelectorAll('[data-route]')]
  const routes = links.map(link => link.dataset.route)
  const panels = [...pages.children]
  const siteTitle = document.title
  const line = document.createElement('span')
  line.id = 'activeLine'
  line.setAttribute('aria-hidden', 'true')
  nav.append(line)
  drawWorld()
  drawCoaches()
  root.style.setProperty('--grain', $('art').style.getPropertyValue('--grain'))
  function matchLight() {
    root.dataset.sky = weather
    for (const id of ['coaches', 'front']) $(id).dataset.weather = weather
    for (const token of ['--zenith', '--horizon', '--low', '--night', '--lamps']) {
      root.style.setProperty(token, $('art').style.getPropertyValue(token))
    }
  }
  matchLight()
  new MutationObserver(matchLight).observe($('art'), {
    attributes: true,
    attributeFilter: ['style', 'data-weather']
  })

  // Same coordinates as the suspension cable and deck in the City illustration.
  // Leave the original lamps and the continuous river animation untouched.
  const bulbs = []
  function light(x, y, step, reflection) {
    const glow = dot(x, y, 19, 'url(#lamp)', 0.78) + dot(x, y, 3.2, '#fff3c3')
    const water = reflection
      ? rep(8, i =>
          r(x - 2 + Math.sin(i * 3 + x) * 4, 240 + i * 6, 5 + i, 1.6, '#ffd88d', 0.69 - i * 0.08)
        )
      : ''
    bulbs.push({ step, svg: '<g opacity="0">' + glow + water + '</g>' })
  }
  for (let j = 0; j < 19; j++) {
    const u = j / 18
    light(617 + 222 * u, 135 + 260 * u * (1 - u), (109 + 222 * u) / 442, false)
  }
  for (let j = 0; j < 27; j++) light(508 + 17 * j, 219, j / 26, true)
  const trail = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  trail.innerHTML = bulbs.map(b => b.svg).join('')
  $('world').append(trail)

  const duration = 1500
  const animations = new Set()
  const routeFromURL = () => routes.find(id => location.hash === '#/' + id) || 'home'
  let active = routeFromURL(),
    requested = active,
    lineMotion,
    scrollFrame
  const moving = () => !still
  function animate(el, frames, ms, delay = 0, easing = 'linear', done) {
    const a = el.animate(frames, { duration: ms, delay, easing, fill: 'both' })
    animations.add(a)
    a.onfinish = () => {
      if (!animations.has(a)) return
      if (done) done()
      animations.delete(a)
      a.cancel()
    }
    return a
  }
  function cancelTransitions() {
    for (const a of animations) a.cancel()
    animations.clear()
    cancelAnimationFrame(scrollFrame)
  }
  function highlight(ms = 0) {
    const item = links[routes.indexOf(requested)]
    for (const link of links) {
      if (link === item) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }
    const old = line.getBoundingClientRect(),
      target = item.getBoundingClientRect()
    const offset = nav.getBoundingClientRect().left
    lineMotion?.cancel()
    line.style.left = target.left - offset + 'px'
    line.style.width = target.width + 'px'
    if (ms && moving()) {
      lineMotion = line.animate(
        [
          { left: old.left - offset + 'px', width: old.width + 'px' },
          { left: line.style.left, width: line.style.width }
        ],
        { duration: ms, easing: 'cubic-bezier(.24,.72,.27,1)' }
      )
    }
  }
  function nameTab() {
    const link = links[routes.indexOf(requested)]
    document.title = requested === 'home' ? siteTitle : link.textContent + ' · ' + siteTitle
  }
  function settle(route) {
    const home = route === 'home'
    active = route
    root.classList.remove('travelling', 'returning')
    root.classList.toggle('inside', !home)
    convoy.inert = !home
    profile.hidden = !home
    pages.hidden = home
    for (const panel of panels) {
      panel.hidden = panel.id !== route
      panel.inert = panel.hidden
    }
  }
  // Keep the same skyline crop on short pages and tall displays. The pinned
  // navigation covers the top of the viewport, so the crop starts below it.
  function readingPosition() {
    const rect = banner.getBoundingClientRect()
    const y = Math.ceil(scrollY + rect.top - nav.offsetHeight + rect.height / 3)
    root.style.setProperty('--drop', y + 'px')
    return y
  }
  function scrollToView(y) {
    cancelAnimationFrame(scrollFrame)
    const start = scrollY,
      distance = y - start,
      epoch = performance.now()
    if (!moving() || Math.abs(distance) < 1) {
      window.scrollTo(0, y)
      return
    }
    function step(now) {
      const u = Math.min(1, Math.max(0, (now - epoch) / 340))
      window.scrollTo(0, start + distance * u * u * (3 - 2 * u))
      if (u < 1) scrollFrame = requestAnimationFrame(step)
    }
    scrollFrame = requestAnimationFrame(step)
  }
  // Yield immediately if the reader scrolls manually.
  for (const evt of ['wheel', 'touchstart', 'pointerdown']) {
    addEventListener(evt, () => cancelAnimationFrame(scrollFrame), { passive: true })
  }
  addEventListener('keydown', e => {
    if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(e.key))
      cancelAnimationFrame(scrollFrame)
  })
  function depart() {
    scrollToView(0)
    convoy.inert = true
    root.classList.add('travelling')
    const travel =
      banner.getBoundingClientRect().right - $('coaches').getBoundingClientRect().left + 4
    // Hold the faded profile in place until the train clears the right edge.
    animate(
      profile,
      [{ opacity: 1 }, { opacity: 0, offset: 200 / duration }, { opacity: 0 }],
      duration
    )
    animate(
      convoy,
      { transform: ['translateX(0)', 'translateX(' + travel + 'px)'] },
      duration,
      0,
      'cubic-bezier(.46,.005,.74,.66)',
      () => {
        settle(requested)
        animate(pages, { opacity: [0, 1] }, 220)
        scrollToView(readingPosition())
      }
    )
  }
  function returnHome() {
    root.classList.remove('inside')
    root.classList.add('travelling', 'returning')
    profile.hidden = false
    scrollToView(0)
    const ahead = $('front').viewBox.baseVal.width / 1440
    const start = `translateX(calc(-50vw - ${(ahead + 0.5) * 100}% - 2px))`
    animate(
      pages,
      [{ opacity: 1 }, { opacity: 0, offset: 180 / duration }, { opacity: 0 }],
      duration
    )
    animate(profile, { opacity: [0, 1] }, 320, duration - 320, 'ease-out')
    animate($('air'), { opacity: [1, 0] }, 190, duration - 190)
    animate($('weatherFx'), { opacity: [0, 1] }, 190, duration - 190)
    animate(
      convoy,
      { transform: [start, 'translateX(0)'] },
      duration,
      0,
      'cubic-bezier(.25,.68,.55,1)',
      () => settle('home')
    )
  }
  function crossBridge(route) {
    const old = $(active),
      incoming = $(route)
    const sign = routes.indexOf(route) > routes.indexOf(active) ? 1 : -1
    const shift = sign * Math.min(32, innerWidth * 0.048)
    const x = dx => 'translateX(' + dx + 'px)'
    active = route
    old.inert = true
    incoming.hidden = false
    incoming.inert = false
    animate(
      old,
      { opacity: [1, 0], transform: [x(0), x(-shift * 0.72)] },
      140,
      0,
      'ease-in',
      () => {
        old.hidden = true
      }
    )
    animate(
      incoming,
      { opacity: [0, 1], transform: [x(shift), x(0)] },
      220,
      140,
      'cubic-bezier(.2,.72,.27,1)'
    )
    scrollToView(readingPosition())
    bulbs.forEach(({ step }, i) => {
      animate(
        trail.children[i],
        [{ opacity: 0 }, { opacity: 1, offset: 0.32 }, { opacity: 0 }],
        220,
        (sign > 0 ? step : 1 - step) * 360,
        'ease-in-out'
      )
    })
  }
  function navigate(route) {
    if (route === requested) return
    requested = route
    nameTab()
    highlight(360)
    // Multiple clicks while departing only change the destination.
    if (root.classList.contains('travelling') && active === 'home' && route !== 'home') return
    cancelTransitions()
    settle(active)
    if (active === route || !moving()) {
      settle(route)
      window.scrollTo(0, route === 'home' ? 0 : readingPosition())
    } else if (active === 'home') depart()
    else if (route === 'home') returnHome()
    else crossBridge(route)
  }
  history.scrollRestoration = 'manual'
  for (const link of links)
    link.addEventListener('click', event => {
      if (event.button || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return
      event.preventDefault()
      if (link.dataset.route === requested) return
      history.pushState(null, '', link.hash)
      navigate(link.dataset.route)
    })
  addEventListener('popstate', () => navigate(routeFromURL()))
  addEventListener('hashchange', () => navigate(routeFromURL()))
  const layoutObserver = new ResizeObserver(() => {
    highlight()
    const previous = parseFloat(root.style.getPropertyValue('--drop'))
    const aligned = root.classList.contains('inside') && Math.abs(scrollY - previous) < 1
    const next = readingPosition()
    if (aligned && next !== previous) window.scrollTo(0, next)
  })
  layoutObserver.observe(nav)
  layoutObserver.observe(banner)
  document.fonts.ready.then(() => highlight())
  settle(active)
  nameTab()
  highlight()
  if (active !== 'home') window.scrollTo(0, readingPosition())
  startRiver(root, plate, banner)
}

setupNavigation()
