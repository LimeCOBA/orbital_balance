const OT = {
    width: 1280,
    height: 720,
    step: 1 / 240,
    gravity: 100000,
    orbits: [],
    shot: null,
}

const OT_KEYS = { KeyA: false, KeyD: false, ArrowLeft: false, ArrowRight: false }

function clearOTKeys() {
    for (var key in OT_KEYS)
        OT_KEYS[key] = false
}

function initOT(ot_f) {
    var type = PLANET_TYPES[Math.floor(Math.random() * PLANET_TYPES.length)]
    ot_f.planet = { ...type,
        x: ot_f.width / 2,
        y: ot_f.height * 0.375,
        width: type.width / 2,
        height: type.height / 2 }
    ot_f.left = { half: 0,
        xr: 0.5,
        width: 120,
        height: 80,
        angle: -Math.PI / 2,
        speed: 250,
        hp: 3,
        stones: 30,
        onOrbit: 0 }
    ot_f.right = { ...ot_f.left,
        half: 1 }
    ot_f.shot = null
    ot_f.orbits = []
    ot_f.lastStep = performance.now()
    clearOTKeys()
    return ot_f
}

function getOTView(context_f, ot_f) {
    var scale = getFieldScale(context_f, ot_f)
    if (!scale)
        return null
    var width = context_f.canvas.width / scale
    var height = context_f.canvas.height / scale
    return { scale, width, height, left: ot_f.planet.x - width / 2, top: ot_f.planet.y - height * 0.375 }
}

function positionOTShip(player, view) {
    player.x = view.left + (player.half + player.xr) * view.width / 2
    player.y = view.top + view.height - 70
}

function aimOT(player, view) {
    var x = view.left + mouse.x / view.scale
    var y = view.top + mouse.y / view.scale
    player.angle = Math.atan2(y - player.y, x - player.x)
}

function handleOTInput(context_f, ot_f, e) {
    if (e.type === "wheel" || Object.hasOwn(OT_KEYS, e.code)) e.preventDefault()
    if (ot_f.shot) return
    if (e.code === "KeyR" && e.type === "keydown" && !e.repeat) {
        initOT(ot_f)
        return
    }
    var player = mouse.x < context_f.canvas.width / 2 ? ot_f.left : ot_f.right
    if (e.type === "click" && player.stones > 0) {
        var view = getOTView(context_f, ot_f)
        if (!view)
            return
        positionOTShip(player, view)
        aimOT(player, view)
        var cos = Math.cos(player.angle)
        var sin = Math.sin(player.angle)
        var startDistance = player.height / 2 + 8 + 1
        ot_f.shot = {
            owner: player, height: 16,
            x: player.x + startDistance * cos, y: player.y + startDistance * sin,
            vx: player.speed * cos, vy: player.speed * sin,
            orbit: null,
        }
        player.stones--
        clearOTKeys()
        ot_f.lastStep = performance.now()
    } else if (e.type === "wheel") {
        player.speed = Math.max(50, Math.min(400, player.speed - 25 * Math.sign(e.deltaY)))
    } else if (Object.hasOwn(OT_KEYS, e.code) && !e.repeat) {
        OT_KEYS[e.code] = e.type === "keydown"
    }
}

function moveOTShip(ot_f, player, view) {
    var direction
    if (player === ot_f.left)
        direction = Number(OT_KEYS.KeyD) - Number(OT_KEYS.KeyA)
    else
        direction = Number(OT_KEYS.ArrowRight) - Number(OT_KEYS.ArrowLeft)
    player.xr += direction * 240 * ot_f.step / (view.width / 2)
    player.xr = Math.max(0.1, Math.min(0.9, player.xr))
}

function finishOTStone(ot_f, stone, result) {
    var player = stone.owner
    if (stone === ot_f.shot)
        ot_f.shot = null
    else {
        removeItemOnce(ot_f.orbits, stone)
        player.onOrbit--
    }
    if (result === "orbit") {
        ot_f.orbits.push(stone)
        player.onOrbit++
    } else if (result === "ship") {
        ot_f.left.hp--
        ot_f.right.hp--
    } else {
        player.hp--
    }
    if (ot_f.left.hp === 0 && ot_f.right.hp === 0)
        finishLevel("DRAW")
    else if (ot_f.left.hp === 0 || ot_f.right.onOrbit === 30)
        finishLevel("RIGHT WINS")
    else if (ot_f.right.hp === 0 || ot_f.left.onOrbit === 30)
        finishLevel("LEFT WINS")
    else if (!ot_f.shot && ot_f.left.stones === 0 && ot_f.right.stones === 0)
        finishLevel("DRAW")
}

function moveOTOrbit(stone, planet, dt) {
    var orbit = stone.orbit
    orbit.angle += orbit.speed * dt
    stone.x = planet.x + orbit.radius * Math.cos(orbit.angle)
    stone.y = planet.y + orbit.radius * Math.sin(orbit.angle)
}

function stepOTStone(ot_f, stone, view) {
    var planet = ot_f.planet
    var dt = ot_f.step
    var radius = stone.height / 2
    var oldX = stone.x
    var oldY = stone.y
    if (stone.orbit) {
        moveOTOrbit(stone, planet, dt)
    } else {
        applyPlanetGravity(stone, planet, ot_f.gravity, dt)
        stone.x += stone.vx * dt
        stone.y += stone.vy * dt
        if (touchesCircle(oldX, oldY, stone, planet)) {
            finishOTStone(ot_f, stone, "miss")
            return
        }
        if (oldY > planet.y && stone.y <= planet.y) {
            // скрость 0 ибо иначе никак
            stone.x = oldX + (stone.x - oldX) * (planet.y - oldY) / (stone.y - oldY)
            stone.y = planet.y
            stone.vx = 0
            stone.vy = 0
            var mu = ot_f.gravity * planet.height / 2
            var orbitRadius = Math.abs(stone.x - planet.x)
            var direction = stone.x < planet.x ? 1 : -1
            stone.orbit = {
                radius: orbitRadius, angle: direction === 1 ? Math.PI : 0,
                speed: direction * Math.sqrt(mu / (orbitRadius ** 3)),
            }

            // орбита есть
            if (orbitRadius + radius < Math.min(view.width / 2, planet.y - view.top)) {
                finishOTStone(ot_f, stone, "orbit")
                return
            }
        }
    }
    if (touchesCircle(oldX, oldY, stone, ot_f.left) || touchesCircle(oldX, oldY, stone, ot_f.right)) {
        finishOTStone(ot_f, stone, "ship")
    } else if (stone.x - radius <= view.left || stone.x + radius >= view.left + view.width || stone.y - radius <= view.top || stone.y + radius >= view.top + view.height) {
        finishOTStone(ot_f, stone, "miss")
    } else if (stone.orbit && stone.y < planet.y && (oldX - planet.x) * (stone.x - planet.x) <= 0) {
        // Между шагами камень прошёл верхнюю точку окружности.
        if (planet.y - stone.orbit.radius - radius <= view.top)
            finishOTStone(ot_f, stone, "miss")
        else if (stone === ot_f.shot && stone.orbit.radius + radius < view.width / 2)
            finishOTStone(ot_f, stone, "orbit")
    }
}

function drawOT(context_f, ot_f, paused = false) {
    var view = getOTView(context_f, ot_f)
    if (!view)
        return
    var player = mouse.x < context_f.canvas.width / 2 ? ot_f.left : ot_f.right
    positionOTShip(ot_f.left, view)
    positionOTShip(ot_f.right, view)
    if (!paused) {
        var now = performance.now()
        var stepMs = ot_f.step * 1000
        ot_f.lastStep = Math.max(ot_f.lastStep, now - 100)
        while (now - ot_f.lastStep >= stepMs) {
            for (var i = ot_f.orbits.length - 1; i >= 0; i--) {
                stepOTStone(ot_f, ot_f.orbits[i], view)
                if (game_state !== "ot")
                    return
            }
            if (ot_f.shot)
                stepOTStone(ot_f, ot_f.shot, view)
            else
                moveOTShip(ot_f, player, view)
            if (game_state !== "ot")
                return
            ot_f.lastStep += stepMs
        }
    }

    positionOTShip(player, view)
    if (!paused && !ot_f.shot)
        aimOT(player, view)
    context_f.save()
    context_f.scale(view.scale, view.scale)
    context_f.translate(-view.left, -view.top)
    var planet = ot_f.planet
    drawImageRotated(context_f, planet.image, planet.x - planet.width / 2, planet.y - planet.height / 2, planet.width, planet.height, 0)
    for (var ship of [ot_f.left, ot_f.right]) {
        drawImageRotated(context_f, SHIP_IMAGE, ship.x - ship.width / 2, ship.y - ship.height / 2, ship.width, ship.height, ship.angle + Math.PI / 2)
    }
    if (!paused && !ot_f.shot && player.stones > 0) {
        var color = player === ot_f.left ? COLORS.RED_PLAYER : COLORS.BLUE_PLAYER
        drawAimArrow(context_f, player, player.angle, player.speed, color)
    }
    for (var stone of ot_f.orbits)
        drawOTStone(context_f, stone)
    if (ot_f.shot)
        drawOTStone(context_f, ot_f.shot)

    context_f.translate(view.left, view.top)
    context_f.font = "20px Space"
    context_f.textBaseline = "top"
    for (var ship of [ot_f.left, ot_f.right]) {
        var leftSide = ship === ot_f.left
        var edge = leftSide ? 24 : view.width - 24
        for (var i = 0; i < ship.hp; i++)
            drawHeart(context_f, edge + (leftSide ? 1 : -1) * (14 + i * 34), 25, 7)
        context_f.fillStyle = COLORS.INTERFACE_DEFAULT
        context_f.textAlign = leftSide ? "left" : "right"
        context_f.fillText("STONES " + ship.stones + "    IN ORBIT " + ship.onOrbit, edge, 48)
    }
    if (!paused) {
        context_f.textAlign = "center"
        var text = "A/D    |    LEFT/RIGHT    ·    WHEEL: SPEED    CLICK: SHOOT"
        context_f.fillText(text, view.width / 2, 18)
    }
    context_f.restore()
}

function drawOTStone(context_f, stone) {
    var size = stone.height
    drawImageRotated(context_f, STONE_IMAGE, stone.x - size / 2, stone.y - size / 2, size, size, 0)
}
