const canvas = document.getElementById("canvas")
const context = canvas.getContext("2d")

const font = new FontFace("Space", "url(assets/fonts/space.ttf)")
font.load()
document.fonts.add(font)

document.addEventListener("click", clickHandler)
document.addEventListener("mousemove", moveHandler)

var BG_ready = initBG(BG, 200, 7)
var MAIN_MENU_ready = initMainMenu(MAIN_MENU)
var game_state = "main_menu"

function clickHandler(e) {
    if (game_state === "main_menu") {
        coordss = getButtonCoords(context, MAIN_MENU_ready)
        MAIN_MENU_ready.buttons.forEach((button, i) => {
            coords = coordss[i]
            if (e.clientX >= coords[0] && e.clientX <= coords[0] + button.width && e.clientY >= coords[1] && e.clientY <= coords[1] + button.height)
                button.action()
        });
    }
}

function moveHandler(e) {
    if (game_state === "main_menu") {
        coordss = getButtonCoords(context, MAIN_MENU_ready)
        MAIN_MENU_ready.buttons.forEach((button, i) => {
            coords = coordss[i]
            if (e.clientX >= coords[0] && e.clientX <= coords[0] + button.width && e.clientY >= coords[1] && e.clientY <= coords[1] + button.height)
                button.hovered = true
            else
                button.hovered = false
        });
    }
}

function drawFrame() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    drawBG(context, BG_ready)

    if (game_state === "main_menu") {
        drawMainMenu(context, MAIN_MENU_ready)
    } else if (game_state === "billiard") {

    }
}

function game() {
    drawFrame()

    setTimeout(requestAnimationFrame, 1000 / FPS, game)
}

requestAnimationFrame(game)