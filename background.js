const BG = {
    stars: [],
    comets: [],
}

function initBG(BG_f, stars_f, comets_f) {
    for (var i = 0; i < stars_f; i++)
        BG_f.stars.push(initStar({ ...STAR },
            Math.random(),
            Math.random(),
            Math.random() * 2 + 0.5,
            Math.random() * 0.25 + 0.5,
            Math.random() * 0.2 + 0.05
        ))
    for (var j = 0; j < comets_f; j++)
        BG_f.comets.push(initComet({ ...COMET },
            Math.random(),
            Math.random(),
            Math.random() * 3 + 3,
            Math.random() * 0.5 + 0.25,
            Math.random() * 10 + 5,
            Math.random() * Math.PI * 2
        ))
    return BG_f
}

function drawBG(context_f, BG_f) {
    context_f.fillStyle = COLORS.COSMIC_BG
    context_f.fillRect(0, 0, context_f.canvas.width, context_f.canvas.height)

    context_f.fillStyle = COLORS.STAR_COMET
    BG_f.stars.forEach(star => {
        drawStar(context_f, star)
    });
    BG_f.comets.forEach(comet => {
        drawComet(context_f, comet)        
    });
}

const STAR = {
    xr: 0.0,
    yr: 0.0,
    radius: 0.0,
    brightness: 1.0,
    flashingSpeed: 0.2,
    isFlash: 0.0,
}

function initStar(STAR_f, xr_f, yr_f, radius_f, brightness_f, flashingSpeed_f) {
    STAR_f.xr = xr_f
    STAR_f.yr = yr_f
    STAR_f.radius = radius_f
    STAR_f.brightness = brightness_f
    STAR_f.flashingSpeed = flashingSpeed_f
    STAR_f.flash = 0.0

    return STAR_f
}

function drawStar(context_f, star_f) {
    var currWidth = context_f.canvas.width
    var currHeight = context_f.canvas.height

    if (star_f.flash >= 0.0)
        star_f.flash -= star_f.flashingSpeed / FPS
    
    if (star_f.flash < 0.0) {
        star_f.flash = 0.0 
        if (Math.random() > 0.999)
            star_f.flash = 1.0
    }

    var flashingK = (1 + -(Math.cos(Math.PI * 2 * star_f.flash))) / 2

    context_f.beginPath()
    context_f.arc(star_f.xr * currWidth, star_f.yr * currHeight, star_f.radius, 0, 2 * Math.PI)
    context_f.globalAlpha = star_f.brightness * flashingK
    context_f.fill()
    context_f.closePath()
    context_f.globalAlpha = 1.0
}

const COMET = {
    xr: 0.0,
    yr: 0.0,
    radius: 0.0,
    brightness: 1.0,
    trace: 0.0,
    trace_angle: 0.0,
    flash: false,
}

function initComet(COMET_f, xr_f, yr_f, radius_f, brightness_f, trace_f, trace_angle_f) {
    COMET_f.xr = xr_f
    COMET_f.yr = yr_f
    COMET_f.radius = radius_f
    COMET_f.brightness = brightness_f
    COMET_f.trace = trace_f
    COMET_f.trace_angle = trace_angle_f
    COMET_f.flash = 0.0

    return COMET_f
}

function drawComet(context_f, comet_f) {
    var currWidth = context_f.canvas.width
    var currHeight = context_f.canvas.height
    
    if (comet_f.flash >= 0.0)
        comet_f.flash -= 0.2 / FPS
    
    if (comet_f.flash < 0.0) {
        comet_f.xr = Math.random()
        comet_f.yr = Math.random()
        comet_f.flash = 0.0 
        if (Math.random() > 0.999)
            comet_f.flash = 1.0
    }
    
    var flashingK = (1 + -(Math.cos(Math.PI * 2 * comet_f.flash))) / 2
    var aspectRoot = Math.pow(currWidth / currHeight, 0.5) 
    
    comet_f.xr += Math.cos(comet_f.trace_angle) / aspectRoot / 3000
    comet_f.yr += Math.sin(comet_f.trace_angle) * aspectRoot / 3000

    var firstAngle = comet_f.trace_angle - Math.PI * 0.5
    var secondAngle = comet_f.trace_angle + Math.PI * 0.5

    context_f.beginPath()
    context_f.arc(comet_f.xr * currWidth, comet_f.yr * currHeight, comet_f.radius, firstAngle, secondAngle, firstAngle > secondAngle)
    context_f.lineTo(comet_f.xr * currWidth - 10 * comet_f.radius * flashingK * Math.cos(comet_f.trace_angle), comet_f.yr * currHeight - 10 * comet_f.radius * flashingK * Math.sin(comet_f.trace_angle))
    context_f.globalAlpha = comet_f.brightness * flashingK
    context_f.fill()
    context_f.closePath()
    context_f.globalAlpha = 1.0
}
