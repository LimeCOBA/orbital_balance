const canvas = document.getElementById("canvas")
const context = canvas.getContext("2d")

const font = new FontFace("Space", "url(assets/fonts/space.ttf)")
font.load()
document.fonts.add(font)

document.addEventListener("click", clickHandler)
document.addEventListener("mousemove", moveHandler)
document.addEventListener("keydown", keyDownHandler)
document.addEventListener("keyup", keyUpHandler)
window.addEventListener("blur", clearVerticalKeys)
window.addEventListener("blur", clearOTKeys)
document.addEventListener("wheel", wheelHandler, { passive: false })

var BG_ready = initBG(BG, 200, 7)
var MAIN_MENU_ready = initMainMenu(MAIN_MENU)
var BILLIARD_MENU_ready = initBilliardMenu(BILLIARD_MENU)
var EW_MENU_ready = initEWMenu(EW_MENU)
var PAUSE_MENU_ready = initPauseMenu(PAUSE_MENU)
var BILLIARD_ready
var EW_ready
var mouse = { x: 0, y: 0 }
var game_state = "main_menu"

function clickHandler(e) {
    rememberMouse(e)
    var menu = getActiveMenu()
    if (menu) {
        coordss = getButtonCoords(context, menu, game_state === "main_menu")
        menu.buttons.forEach((button, i) => {
            coords = coordss[i]
            if (e.clientX >= coords[0] && e.clientX <= coords[0] + button.width && e.clientY >= coords[1] && e.clientY <= coords[1] + button.height)
                button.action()
        });
    } else if (game_state === "billiard") {
        clickBilliard(context, BILLIARD_ready, e)
    } else if (game_state === "ew") {
        handleEWInput(context, EW_ready, e)
    } else if (game_state === "ot") {
        handleOTInput(context, OT, e)
    }
}

function moveHandler(e) {
    rememberMouse(e)
    var menu = getActiveMenu()
    if (menu) {
        coordss = getButtonCoords(context, menu, game_state === "main_menu")
        menu.buttons.forEach((button, i) => {
            coords = coordss[i]
            if (e.clientX >= coords[0] && e.clientX <= coords[0] + button.width && e.clientY >= coords[1] && e.clientY <= coords[1] + button.height)
                button.hovered = true
            else
                button.hovered = false
        });
    } else if (game_state === "billiard") {
        moveBilliard(context, BILLIARD_ready, e)
    }
}

function rememberMouse(e) {
    mouse.x = e.clientX
    mouse.y = e.clientY
}

function keyDownHandler(e) {
    if (e.key === "Escape") {
        if (!e.repeat) {
            clearVerticalKeys()
            clearOTKeys()
            escapeMenu()
        }
    } else if (game_state === "billiard")
        keyDownBilliard(BILLIARD_ready, e)
    else if (game_state === "ew")
        handleEWInput(context, EW_ready, e)
    else if (game_state === "ot")
        handleOTInput(context, OT, e)
}

function keyUpHandler(e) {
    if (game_state === "billiard" && BILLIARD_ready.level > 1)
        setVerticalKey(e, false)
    else if (game_state === "ew")
        handleEWInput(context, EW_ready, e)
    else if (game_state === "ot")
        handleOTInput(context, OT, e)
}

function wheelHandler(e) {
    rememberMouse(e)
    if (game_state === "billiard")
        wheelBilliard(BILLIARD_ready, e)
    else if (game_state === "ew")
        handleEWInput(context, EW_ready, e)
    else if (game_state === "ot")
        handleOTInput(context, OT, e)
}

function drawLevel(context_f, level, paused = false) {
    if (level === "billiard") drawBilliard(context_f, BILLIARD_ready, paused)
    if (level === "ew") drawEW(context_f, EW_ready, paused)
    if (level === "ot") drawOT(context_f, OT, paused)
}

function drawFrame() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    drawBG(context, BG_ready)

    if (game_state === "result" && performance.now() >= RESULT_WINDOW.until)
        returnToParent(RESULT_WINDOW.level)

    if (game_state === "main_menu") {
        drawMainMenu(context, MAIN_MENU_ready)
    } else if (game_state === "billiard_menu") {
        drawBilliardMenu(context, BILLIARD_MENU_ready)
    } else if (game_state === "ew_menu") {
        drawEWMenu(context, EW_MENU_ready)
    } else if (game_state === "pause_menu") {
        drawLevel(context, PAUSE_MENU_ready.level, true)
        drawPauseMenu(context, PAUSE_MENU_ready)
    } else if (game_state !== "result") {
        drawLevel(context, game_state)
    }

    if (game_state === "result") {
        drawLevel(context, RESULT_WINDOW.level, true)
        drawResultWindow(context, RESULT_WINDOW)
    }
}

function game() {
    drawFrame()

    setTimeout(requestAnimationFrame, 1000 / FPS, game)
}

requestAnimationFrame(game)
