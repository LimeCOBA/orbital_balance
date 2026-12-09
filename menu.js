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
        () => { game_state = "ot_menu" },
    ))
    return mainMenu_f
}

function drawMainMenu(context_f, mainMenu_f) {
    drawWindow(context_f, mainMenu_f)

    xMiddle = context_f.canvas.width / 2
    yMiddle = context_f.canvas.height / 2
    context_f.drawImage(LOGO, xMiddle - LOGO.naturalWidth / 2, yMiddle - mainMenu_f.height / 2 + 120 - LOGO.naturalHeight / 2)

    context_f.textAlign = "center"
    context_f.textBaseline = "middle"

    var coordss = getButtonCoords(context_f, mainMenu_f)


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
function getButtonCoords(context_f, menuWindow) {
    var indent = 10

    // говнокод (но обоснованный):
    var totalHeight = LOGO.naturalHeight - indent
    menuWindow.buttons.forEach(button => {
        totalHeight += indent + button.height
    })

    xMiddle = context_f.canvas.width / 2
    yMiddle = context_f.canvas.height / 2
    
    var result = []
    var currentHeight = LOGO.naturalHeight - indent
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