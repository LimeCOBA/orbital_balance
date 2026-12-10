const BILLIARD_LEVELS = [
    [{ x: 640, y: 360 }],
    [{ x: 420, y: 310 }, { x: 835, y: 405 }],
    [{ x: 275, y: 360 }, { x: 640, y: 360 }, { x: 1005, y: 360 }],
]

const BILLIARD = {
    width: 1280,
    height: 720,
    gravity: 100000,
    step: 1 / 240,
    ship: { x: 110, y: 450, width: 192, height: 128 },
    target: { x: 1180, y: 445, height: 32 },
    planets: [],
    stone: null,
    angle: 0,
    speed: 250,
}

function initBilliard(billiard_f, level_f) {
    billiard_f.level = level_f
    billiard_f.ship.y = 450
    billiard_f.mouse = null
    billiard_f.lastStep = performance.now()
    clearVerticalKeys()
    billiard_f.planets = []
    BILLIARD_LEVELS[level_f - 1].forEach(position => {
        var type = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)]
        var x = position.x + Math.random() * 40 - 20
        var y = position.y + Math.random() * 40 - 20
        billiard_f.planets.push({ ...type, x, y, width: type.width / level_f, height: type.height / level_f })
    })
    billiard_f.stone = null
    billiard_f.angle = 0
    billiard_f.speed = 250
    return billiard_f
}

function moveBilliard(context_f, billiard_f, e) {
    if (billiard_f.stone)
        return
    billiard_f.mouse = { x: e.clientX, y: e.clientY }
    aimBilliard(context_f, billiard_f)
}

function aimBilliard(context_f, billiard_f) {
    var scale = getFieldScale(context_f, billiard_f)
    if (scale === 0)
        return
    var x = (billiard_f.mouse.x - context_f.canvas.width / 2) / scale + billiard_f.width / 2
    var y = (billiard_f.mouse.y - context_f.canvas.height / 2) / scale + billiard_f.height / 2
    var dx = x - billiard_f.ship.x
    var dy = y - billiard_f.ship.y
    billiard_f.angle = Math.atan2(dy, dx)
}

function wheelBilliard(billiard_f, e) {
    e.preventDefault()
    if (billiard_f.stone)
        return
    billiard_f.speed = Math.max(50, Math.min(400, billiard_f.speed - 25 * Math.sign(e.deltaY)))
}

function clickBilliard(context_f, billiard_f, e) {
    if (billiard_f.stone)
        return

    moveBilliard(context_f, billiard_f, e)
    var cos = Math.cos(billiard_f.angle)
    var sin = Math.sin(billiard_f.angle)
    var stoneSize = 30
    var startDistance = billiard_f.ship.height / 2 + stoneSize / 2
    billiard_f.stone = {
        width: stoneSize,
        height: stoneSize,
        angle: 0,
        spin: (1 + Math.random() * 3) * (Math.random() < 0.5 ? -1 : 1),
        x: billiard_f.ship.x + startDistance * cos,
        y: billiard_f.ship.y + startDistance * sin,
        vx: billiard_f.speed * cos,
        vy: billiard_f.speed * sin,
    }
    billiard_f.lastStep = performance.now()
}

function keyDownBilliard(billiard_f, e) {
    if (billiard_f.level > 1)
        setVerticalKey(e, true)
    if (e.code === "KeyR" && !e.repeat)
        initBilliard(billiard_f, billiard_f.level)
}

function moveBilliardShip(billiard_f, top, screenHeight) {
    var margin = screenHeight / 3
    if (billiard_f.level === 3)
        margin = screenHeight / 5
    var direction = Number(VERTICAL_KEYS.ArrowDown || VERTICAL_KEYS.KeyS) - Number(VERTICAL_KEYS.ArrowUp || VERTICAL_KEYS.KeyW)
    var y = billiard_f.ship.y + direction * 240 * billiard_f.step
    billiard_f.ship.y = Math.max(top + margin, Math.min(top + screenHeight - margin, y))
}

function stepBilliard(billiard_f, left, top) {
    var stone = billiard_f.stone
    var target = billiard_f.target
    var dt = billiard_f.step

    for (var planet of billiard_f.planets) {
        applyPlanetGravity(stone, planet, billiard_f.gravity, dt)
    }
    var oldX = stone.x
    var oldY = stone.y
    stone.x += stone.vx * dt
    stone.y += stone.vy * dt
    stone.angle += stone.spin * dt

    for (var planet of billiard_f.planets) {
        if (touchesCircle(oldX, oldY, stone, planet)) {
            finishLevel("MISS")
            return
        }
    }

    var radius = stone.height / 2
    if (stone.x - radius <= left || stone.x + radius >= billiard_f.width - left ||
        stone.y - radius <= top || stone.y + radius >= billiard_f.height - top) {
        finishLevel("MISS")
    } else if (touchesCircle(oldX, oldY, stone, target)) {
        finishLevel("HIT!")
    }
}

function drawBilliard(context_f, billiard_f, paused = false) {
    var scale = getFieldScale(context_f, billiard_f)
    if (!scale)
        return
    var left = (billiard_f.width - context_f.canvas.width / scale) / 2
    var top = (billiard_f.height - context_f.canvas.height / scale) / 2
    if (!paused) {
        var now = performance.now()
        var stepMs = billiard_f.step * 1000
        billiard_f.lastStep = Math.max(billiard_f.lastStep, now - 100)
        while (now - billiard_f.lastStep >= stepMs) {
            if (billiard_f.level > 1)
                moveBilliardShip(billiard_f, top, context_f.canvas.height / scale)
            if (billiard_f.stone)
                stepBilliard(billiard_f, left, top)
            if (game_state !== "billiard")
                return
            billiard_f.lastStep += stepMs
        }
        if (!billiard_f.stone && billiard_f.mouse)
            aimBilliard(context_f, billiard_f)
    }

    var ship = billiard_f.ship
    var target = billiard_f.target
    var stone = billiard_f.stone
    context_f.save()
    context_f.translate(-left * scale, -top * scale)
    context_f.scale(scale, scale)

    billiard_f.planets.forEach(planet => {
        drawImageRotated(context_f, planet.image, planet.x - planet.width / 2, planet.y - planet.height / 2, planet.width, planet.height, 0)
    })
    drawImageRotated(context_f, SHIP_IMAGE, ship.x - ship.width / 2, ship.y - ship.height / 2, ship.width, ship.height, billiard_f.angle + Math.PI / 2)

    // мишень
    context_f.strokeStyle = COLORS.INTERFACE_DEFAULT
    context_f.fillStyle = COLORS.INTERFACE_ACCENT
    context_f.lineWidth = 3
    for (var i = 0; i < 4; i++) {
        var angle = i * Math.PI / 2
        context_f.beginPath()
        context_f.arc(target.x, target.y, target.height / 2, angle - 0.55, angle + 0.55)
        context_f.stroke()
    }
    context_f.beginPath()
    context_f.arc(target.x, target.y, 7, 0, Math.PI * 2)
    context_f.fill()

    if (!stone) {
        drawAimArrow(context_f, ship, billiard_f.angle, billiard_f.speed, COLORS.INTERFACE_ACCENT)
    }
    if (stone)
        drawImageRotated(context_f, STONE_IMAGE, stone.x - stone.width / 2, stone.y - stone.height / 2, stone.width, stone.height, stone.angle)

    if (paused) {
        context_f.restore()
        return
    }
    var text = "MOUSE: AIM    WHEEL: SPEED    CLICK: SHOOT"
    if (billiard_f.level > 1)
        text = "W/S OR UP/DOWN: MOVE    " + text
    if (stone)
        text = "R: RETRY"
    context_f.fillStyle = COLORS.INTERFACE_DEFAULT
    context_f.textAlign = "left"
    context_f.textBaseline = "top"
    context_f.font = "20px Space"
    context_f.fillText(text, 20, 18)
    context_f.textAlign = "right"
    context_f.fillText("ESC: PAUSE", billiard_f.width - 20, 18)
    context_f.restore()
}
