const BUTTON = {
    width: 0,
    height: 0,
    text: "",
    hovered: false,
    hoverAction: () => {},
    action: () => {},
}

function initButton(button_f, w, h, text_f, hoverAction_f, action_f) {
    button_f.width = w
    button_f.height = h
    button_f.text = text_f
    button_f.hovered = false
    button_f.hoverAction = hoverAction_f
    button_f.action = action_f
    return button_f
}

const MENU_HIERARCHY = [
    "main_menu",
    ["billiard_menu", ["billiard"]],
    ["ew_menu", ["ew"]],
    ["ot"],
]

function getMenuNode(name, tree = MENU_HIERARCHY) {
    if (tree[0] === name) return tree
    for (var child of tree.slice(1)) {
        var node = getMenuNode(name, child)
        if (node) return node
    }
}

function getParent(name, tree = MENU_HIERARCHY) {
    for (var child of tree.slice(1)) {
        if (child[0] === name) return tree[0];
        var parent = getParent(name, child);
        if (parent !== name) return parent;
    }
    return name;
}

const MAIN_MENU = {
    buttons: [],
    buttonsListener: () => {},
    width: 600,
    height: 600,
}

// кнопки у главного меню
function initMainMenu(mainMenu_f) {
    mainMenu_f.buttons.push(initButton({ ...BUTTON },
        500,
        100,
        "BILLIARD",
        () => {  },
        () => { game_state = "billiard_menu" },
    ))
    mainMenu_f.buttons.push(initButton({ ...BUTTON },
        500,
        100,
        "EXCENTRIC WARS",
        () => {  },
        () => { game_state = "ew_menu" },
    ))
    mainMenu_f.buttons.push(initButton({ ...BUTTON },
        500,
        100,
        "ORBITAL TORNADO",
        () => {  },
        () => {
            initOT(OT)
            game_state = "ot"
        },
    ))
    return mainMenu_f
}

function drawMainMenu(context_f, mainMenu_f) {
    drawWindow(context_f, mainMenu_f)

    xMiddle = context_f.canvas.width / 2
    yMiddle = context_f.canvas.height / 2
    context_f.drawImage(LOGO, xMiddle - LOGO.naturalWidth / 2, yMiddle - mainMenu_f.height / 2 + 120 - LOGO.naturalHeight / 2)

    drawMenuButtons(context_f, mainMenu_f, true)
}

const BILLIARD_MENU = {
    buttons: [],
    width: 600,
    height: 400,
}

function initBilliardMenu(menu_f) {
    [1, 2, 3].forEach(count => {
        menu_f.buttons.push(initButton({ ...BUTTON },
            500,
            100,
            "LEVEL " + count,
            () => {  },
            () => {
                BILLIARD_ready = initBilliard(BILLIARD, count)
                game_state = "billiard"
            },
        ))
    })
    return menu_f
}

function drawBilliardMenu(context_f, menu_f) {
    drawWindow(context_f, menu_f)
    drawMenuButtons(context_f, menu_f, false)
}

const EW_MENU = {
    buttons: [],
    width: 600,
    height: 400,
}

function initEWMenu(menu_f) {
    [1, 2, 3].forEach(count => {
        menu_f.buttons.push(initButton({ ...BUTTON }, 500, 100, "LEVEL " + count, () => {}, () => {
            EW_ready = initEW(EW, count)
            game_state = "ew"
        }))
    })
    return menu_f
}

function drawEWMenu(context_f, menu_f) {
    drawWindow(context_f, menu_f)
    drawMenuButtons(context_f, menu_f, false)
}

const RESULT_WINDOW = {
    width: 460,
    height: 150,
    level: "",
    text: "",
    until: 0,
}

function finishLevel(text) {
    RESULT_WINDOW.level = game_state
    RESULT_WINDOW.text = text
    RESULT_WINDOW.until = performance.now() + 2000
    game_state = "result"
}

function drawResultWindow(context_f, window_f) {
    drawWindow(context_f, window_f)
    context_f.font = "30px Space"
    context_f.textAlign = "center"
    context_f.textBaseline = "middle"
    context_f.fillStyle = COLORS.INTERFACE_DEFAULT
    context_f.fillText(window_f.text, context_f.canvas.width / 2, context_f.canvas.height / 2)
}

function returnToParent(level) {
    game_state = getParent(level)
}

const PAUSE_MENU = {
    buttons: [],
    width: 600,
    height: 400,
    level: "",
}

function initPauseMenu(menu_f) {
    menu_f.buttons.push(initButton({ ...BUTTON }, 500, 100, "RESUME", () => {}, resumeLevel))
    menu_f.buttons.push(initButton({ ...BUTTON }, 500, 100, "RETRY", () => {}, () => {
        if (menu_f.level === "billiard") initBilliard(BILLIARD_ready, BILLIARD_ready.level)
        if (menu_f.level === "ew") initEW(EW_ready, EW_ready.level)
        if (menu_f.level === "ot") initOT(OT)
        game_state = menu_f.level
    }))
    menu_f.buttons.push(initButton({ ...BUTTON }, 500, 100, "EXIT TO MENU", () => {}, () => {
        returnToParent(menu_f.level)
    }))
    return menu_f
}

function resumeLevel() {
    game_state = PAUSE_MENU.level
    if (game_state === "billiard") BILLIARD_ready.lastStep = performance.now()
    if (game_state === "ew") EW_ready.lastStep = performance.now()
    if (game_state === "ot") OT.lastStep = performance.now()
}

function escapeMenu() {
    if (game_state === "pause_menu") {
        resumeLevel()
        return
    }
    if (game_state === MENU_HIERARCHY[0]) return

    var node = getMenuNode(game_state)
    if (!node) return
    if (node.length > 1) {
        returnToParent(game_state)
    } else {
        PAUSE_MENU.level = game_state
        PAUSE_MENU.buttons.forEach(button => { button.hovered = false })
        game_state = "pause_menu"
    }
}

function getActiveMenu() {
    if (game_state === "main_menu") return MAIN_MENU_ready
    if (game_state === "billiard_menu") return BILLIARD_MENU_ready
    if (game_state === "ew_menu") return EW_MENU_ready
    if (game_state === "pause_menu") return PAUSE_MENU_ready
}

function drawPauseMenu(context_f, menu_f) {
    drawWindow(context_f, menu_f)
    drawMenuButtons(context_f, menu_f, false)
}

function drawMenuButtons(context_f, mainMenu_f, withLogo) {
    context_f.textAlign = "center"
    context_f.textBaseline = "middle"

    var coordss = getButtonCoords(context_f, mainMenu_f, withLogo)

    coordss.forEach((coords, i) => {
        xButtonMiddle = coords[0] + mainMenu_f.buttons[i].width / 2
        yButtonMiddle = coords[1] + mainMenu_f.buttons[i].height / 2

        context_f.fillStyle = COLORS.INTERFACE_MAIN
        fillRoundedRectangle(context_f, coords[0], coords[1], mainMenu_f.buttons[i].width, mainMenu_f.buttons[i].height, 20)

        if (mainMenu_f.buttons[i].hovered)
            context_f.fillStyle = COLORS.INTERFACE_ACCENT
        else
            context_f.fillStyle = COLORS.INTERFACE_DEFAULT

        context_f.font = "30px Space"
        context_f.fillText(mainMenu_f.buttons[i].text, xButtonMiddle, yButtonMiddle)
    });
}

// универсально если есть кнопки в нем и width height. це надо чтобы выдавать координаты кнопки на отрисовку
function getButtonCoords(context_f, menuWindow, withLogo = false) {
    var indent = 10

    // говнокод (но обоснованный):
    var totalHeight = -indent
    if (withLogo) {
        totalHeight += LOGO.naturalHeight
    }

    menuWindow.buttons.forEach(button => {
        totalHeight += indent + button.height
    })

    xMiddle = context_f.canvas.width / 2
    yMiddle = context_f.canvas.height / 2
    
    var result = []
    var currentHeight = -indent
    if (withLogo) {
        currentHeight += LOGO.naturalHeight
    }

    menuWindow.buttons.forEach(button => {
        currentHeight += indent
        result.push([xMiddle - button.width / 2, yMiddle - totalHeight / 2 + currentHeight])
        currentHeight += button.height
    })

    return result
}

// универсально если объект имеет width height
function drawWindow(context_f, menuWindow) {
    xMiddle = context_f.canvas.width / 2
    yMiddle = context_f.canvas.height / 2

    xStart = xMiddle - menuWindow.width / 2
    yStart = yMiddle - menuWindow.height / 2

    context_f.fillStyle = COLORS.METALLIC_FRAME
    context_f.lineWidth = 10

    fillRoundedRectangle(context_f, xStart, yStart, menuWindow.width, menuWindow.height, 40)

    context_f.strokeStyle = COLORS.METALLIC

    strokeRoundedRectangle(context_f, xStart, yStart, menuWindow.width, menuWindow.height, 40)
}
