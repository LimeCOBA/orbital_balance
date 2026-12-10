const FPS = 60

const PLANET_TYPES = [
    { name: "pruto",   type: 1 },
    { name: "mercury", type: 1 },
    { name: "mars",    type: 1 },
    { name: "venus",   type: 2 },
    { name: "earth",   type: 2 },
    { name: "neptune", type: 2 },
    { name: "uranus",  type: 2 },
    { name: "saturn",  type: 3, heightRatio: 702 / 939 },
    { name: "jupiter", type: 3 },
]

PLANET_TYPES.forEach(planet => {
    planet.width = 200
    if (planet.type === 1) planet.width = 100
    if (planet.type === 3) planet.width = 320
    planet.height = Math.round(planet.width * (planet.heightRatio || 1))
    planet.image = new Image()
    planet.image.src = "assets/img/planets/" + planet.name + ".png"
})

const SHIP_IMAGE = new Image()
SHIP_IMAGE.src = "assets/img/player/player_top.png"
const STONE_IMAGE = new Image()
STONE_IMAGE.src = "assets/img/player/asteroid.png"

const VERTICAL_KEYS = { ArrowUp: false, ArrowDown: false, KeyW: false, KeyS: false }

function setVerticalKey(e, pressed) {
    if (!Object.hasOwn(VERTICAL_KEYS, e.code)) return
    e.preventDefault()
    if (!e.repeat || !pressed) VERTICAL_KEYS[e.code] = pressed
}

function clearVerticalKeys() {
    VERTICAL_KEYS.ArrowUp = false
    VERTICAL_KEYS.ArrowDown = false
    VERTICAL_KEYS.KeyW = false
    VERTICAL_KEYS.KeyS = false
}

function drawHeart(context_f, x, y, radius) {
    context_f.fillStyle = COLORS.STAR_COMET
    context_f.beginPath()
    context_f.arc(x - radius, y, radius, Math.PI, 2 * Math.PI)
    context_f.arc(x + radius, y, radius, Math.PI, 2 * Math.PI)
    context_f.lineTo(x, y + 2 * radius)
    context_f.closePath()
    context_f.fill()
}

function getFieldScale(context_f, field_f) {
    return Math.min(context_f.canvas.width / field_f.width, context_f.canvas.height / field_f.height)
}

function drawAimArrow(context_f, ship, angle, speed, color) {
    context_f.save()
    context_f.translate(ship.x, ship.y)
    context_f.rotate(angle)
    context_f.fillStyle = color
    for (var i = 0; i < speed / 25; i++) {
        var x = ship.height / 2 + 2 + i * 12
        context_f.beginPath()
        context_f.moveTo(x, -4)
        context_f.lineTo(x + 9, 0)
        context_f.lineTo(x, 4)
        context_f.closePath()
        context_f.fill()
    }
    context_f.restore()
}

function applyPlanetGravity(stone, planet, gravity, dt) {
    var dx = planet.x - stone.x
    var dy = planet.y - stone.y
    var mass = planet.height / 2
    var gravityStep = gravity * mass * dt / (Math.hypot(dx, dy) ** 3)
    stone.vx += dx * gravityStep
    stone.vy += dy * gravityStep
}

// x, y — предыдущий центр движущегося круга. У обоих кругов height — диаметр.
function touchesCircle(x, y, moving, other) {
    var dx = moving.x - x
    var dy = moving.y - y
    var lengthSquared = dx * dx + dy * dy
    var t = 0
    if (lengthSquared > 0)
        t = Math.max(0, Math.min(1, ((other.x - x) * dx + (other.y - y) * dy) / lengthSquared))
    var gapX = x + t * dx - other.x
    var gapY = y + t * dy - other.y
    var radius = (moving.height + other.height) / 2
    return gapX * gapX + gapY * gapY <= radius * radius
}

LOGO = new Image()
LOGO.src = "assets/img/ui/logo.png"

// потом, просто этого нет в жс
function removeItemOnce(arr, value) {
    var index = arr.indexOf(value);
    if (index > -1) {
        arr.splice(index, 1);
    }
    return arr;
}

// скругленный прямоугольник (моя работа)
function fillRoundedRectangle(context_f, x, y, w, h, r) {
    context_f.beginPath()

    context_f.moveTo(x + r, y)
    context_f.lineTo(x + w - r, y)

    context_f.arc(x + w - r, y + r, r, -Math.PI / 2, 0)

    context_f.lineTo(x + w, y + r)
    context_f.lineTo(x + w, y + h - r)

    context_f.arc(x + w - r, y + h - r, r, 2 * Math.PI, Math.PI / 2)

    context_f.lineTo(x + w - r, y + h)
    context_f.lineTo(x + r, y + h)

    context_f.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI)

    context_f.lineTo(x, y + h - r)
    context_f.lineTo(x, y + r)

    context_f.arc(x + r, y + r, r, Math.PI, 3 * Math.PI / 2)

    context_f.closePath()
    
    context_f.fill()
}

// скругленный прямоугольник (моя работа)
function strokeRoundedRectangle(context_f, x, y, w, h, r) {
    context_f.beginPath()

    context_f.moveTo(x + r, y)
    context_f.lineTo(x + w - r, y)

    context_f.arc(x + w - r, y + r, r, -Math.PI / 2, 0)

    context_f.lineTo(x + w, y + r)
    context_f.lineTo(x + w, y + h - r)

    context_f.arc(x + w - r, y + h - r, r, 2 * Math.PI, Math.PI / 2)

    context_f.lineTo(x + w - r, y + h)
    context_f.lineTo(x + r, y + h)

    context_f.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI)

    context_f.lineTo(x, y + h - r)
    context_f.lineTo(x, y + r)

    context_f.arc(x + r, y + r, r, Math.PI, 3 * Math.PI / 2)

    context_f.closePath()

    context_f.stroke()
}

// поворот картинки (к этой функции не имею отношения, виноват жс)
function drawImageRotated(ctx, image, x, y, w, h, angle, pivotX = 0, pivotY = 0) {
    if (!ctx || !image || ![x, y, w, h, angle, pivotX, pivotY].every(Number.isFinite)) return false;
    if (!w || !h) return true;

    var px = w / 2 + pivotX;
    var py = h / 2 + pivotY;

    try {
        if (image.complete === false || image.naturalWidth === 0) return false;
        ctx.save();
        try {
            ctx.translate(x + px, y + py);
            ctx.rotate(angle);
            ctx.drawImage(image, -px, -py, w, h);
        } finally {
            ctx.restore();
        }
        return true;
    } catch {
        return false;
    }
}
