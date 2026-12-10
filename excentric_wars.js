const EW_LEVELS = [
    [{ x: 640, y: 360 }],
    [{ x: 420, y: 310 }, { x: 835, y: 405 }],
    [{ x: 275, y: 360 }, { x: 640, y: 360 }, { x: 1005, y: 360 }],
]

const EW = {
    width: 1280,
    height: 720,
    gravity: 100000,
    step: 1 / 240,
    planets: [],
    stone: null,
}

function initEW(ew_f, level_f) {
    ew_f.level = level_f
    ew_f.left = { x: 110, y: 450, width: 192, height: 128, angle: 0, speed: 250, hp: 3 }
    ew_f.right = { ...ew_f.left, x: ew_f.width - ew_f.left.x, angle: Math.PI }
    ew_f.stone = null
    ew_f.lastStep = performance.now()
    clearVerticalKeys()
    ew_f.planets = []
    EW_LEVELS[level_f - 1].forEach(position => {
        var type = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)]
        var x = position.x + Math.random() * 40 - 20
        var y = position.y + Math.random() * 40 - 20
        ew_f.planets.push({ ...type, x, y, width: type.width / level_f, height: type.height / level_f })
    })
    return ew_f
}

function getEWPlayer(context_f, ew_f) {
    if (mouse.x < context_f.canvas.width / 2)
        return ew_f.left
    return ew_f.right
}

function aimEW(context_f, ew_f, player) {
    var scale = getFieldScale(context_f, ew_f)
    if (!scale)
        return
    var x = (mouse.x - context_f.canvas.width / 2) / scale + ew_f.width / 2
    var y = (mouse.y - context_f.canvas.height / 2) / scale + ew_f.height / 2
    player.angle = Math.atan2(y - player.y, x - player.x)
}

// Пока летит камень, ни один из двух кораблей не принимает команды.
function handleEWInput(context_f, ew_f, e) {
    if (e.type === "wheel")
        e.preventDefault()
    if (ew_f.stone)
        return

    var player = getEWPlayer(context_f, ew_f)
    if (e.type === "click") {
        aimEW(context_f, ew_f, player)
        shootEW(ew_f, player)
    } else if (e.type === "wheel") {
        player.speed = Math.max(50, Math.min(400, player.speed - 25 * Math.sign(e.deltaY)))
    } else if (e.type === "keydown" || e.type === "keyup") {
        setVerticalKey(e, e.type === "keydown")
        if (e.type === "keydown" && e.code === "KeyR" && !e.repeat)
            initEW(ew_f, ew_f.level)
    }
}

function shootEW(ew_f, player) {
    var cos = Math.cos(player.angle)
    var sin = Math.sin(player.angle)
    var stoneSize = 30
    var startDistance = player.height / 2 + stoneSize / 2
    ew_f.stone = {
        shooter: player,
        width: stoneSize,
        height: stoneSize,
        angle: 0,
        spin: (1 + Math.random() * 3) * (Math.random() < 0.5 ? -1 : 1),
        x: player.x + startDistance * cos,
        y: player.y + startDistance * sin,
        vx: player.speed * cos,
        vy: player.speed * sin,
    }
    clearVerticalKeys()
    ew_f.lastStep = performance.now()
}

function moveEWPlayer(ew_f, player, top, screenHeight) {
    var margin = screenHeight / 3
    if (ew_f.level === 3)
        margin = screenHeight / 5
    var direction
    if (player === ew_f.left)
        direction = Number(VERTICAL_KEYS.KeyS) - Number(VERTICAL_KEYS.KeyW)
    else
        direction = Number(VERTICAL_KEYS.ArrowDown) - Number(VERTICAL_KEYS.ArrowUp)
    var y = player.y + direction * 240 * ew_f.step
    player.y = Math.max(top + margin, Math.min(top + screenHeight - margin, y))
}

function stepEWStone(ew_f, left, top) {
    var stone = ew_f.stone
    var dt = ew_f.step
    for (var planet of ew_f.planets) {
        applyPlanetGravity(stone, planet, ew_f.gravity, dt)
    }
    var oldX = stone.x
    var oldY = stone.y
    stone.x += stone.vx * dt
    stone.y += stone.vy * dt
    stone.angle += stone.spin * dt

    for (var planet of ew_f.planets) {
        if (touchesCircle(oldX, oldY, stone, planet)) {
            finishEWShot(ew_f, stone.shooter)
            return
        }
    }
    var radius = stone.height / 2
    var opponent = stone.shooter === ew_f.left ? ew_f.right : ew_f.left
    if (touchesCircle(oldX, oldY, stone, opponent)) {
        finishEWShot(ew_f, opponent)
    } else if (stone.x - radius <= left || stone.x + radius >= ew_f.width - left || stone.y - radius <= top || stone.y + radius >= ew_f.height - top) {
        finishEWShot(ew_f, stone.shooter)
    }
}

function finishEWShot(ew_f, damagedPlayer) {
    ew_f.stone = null
    damagedPlayer.hp--
    if (damagedPlayer.hp === 0) {
        finishLevel(damagedPlayer === ew_f.left ? "RIGHT WINS" : "LEFT WINS")
    }
}

function drawEW(context_f, ew_f, paused = false) {
    var scale = getFieldScale(context_f, ew_f)
    if (!scale)
        return
    var left = (ew_f.width - context_f.canvas.width / scale) / 2
    var top = (ew_f.height - context_f.canvas.height / scale) / 2
    var player = getEWPlayer(context_f, ew_f)
    if (!paused) {
        var now = performance.now()
        var stepMs = ew_f.step * 1000
        ew_f.lastStep = Math.max(ew_f.lastStep, now - 100)
        while (now - ew_f.lastStep >= stepMs) {
            if (ew_f.stone)
                stepEWStone(ew_f, left, top)
            else
                moveEWPlayer(ew_f, player, top, context_f.canvas.height / scale)
            if (game_state !== "ew")
                return
            ew_f.lastStep += stepMs
        }
        if (!ew_f.stone)
            aimEW(context_f, ew_f, player)
    }

    context_f.save()
    context_f.translate(-left * scale, -top * scale)
    context_f.scale(scale, scale)
    ew_f.planets.forEach(planet => {
        drawImageRotated(context_f, planet.image, planet.x - planet.width / 2, planet.y - planet.height / 2,
            planet.width, planet.height, 0)
    })
    for (var ship of [ew_f.left, ew_f.right]) {
        drawImageRotated(context_f, SHIP_IMAGE, ship.x - ship.width / 2, ship.y - ship.height / 2,
            ship.width, ship.height, ship.angle + Math.PI / 2)
    }
    var stone = ew_f.stone
    if (stone) {
        drawImageRotated(context_f, STONE_IMAGE, stone.x - stone.width / 2, stone.y - stone.height / 2,
            stone.width, stone.height, stone.angle)
    } else if (!paused) {
        var color = player === ew_f.left ? COLORS.RED_PLAYER : COLORS.BLUE_PLAYER
        drawAimArrow(context_f, player, player.angle, player.speed, color)
    }
    for (var i = 0; i < ew_f.left.hp; i++)
        drawHeart(context_f, 36 + i * 34, 30, 7)
    for (var i = 0; i < ew_f.right.hp; i++)
        drawHeart(context_f, ew_f.width - 36 - i * 34, 30, 7)
    if (!paused) {
        context_f.fillStyle = COLORS.INTERFACE_DEFAULT
        context_f.font = "20px Space"
        context_f.textBaseline = "top"
        context_f.textAlign = "left"
        context_f.fillText("W/S", 22, 52)
        context_f.textAlign = "right"
        context_f.fillText("UP/DOWN", ew_f.width - 22, 52)
        context_f.textAlign = "center"
        context_f.fillText("WHEEL: SPEED    CLICK: SHOOT    ESC: PAUSE", ew_f.width / 2, 20)
    }
    context_f.restore()
}

