const FPS = 60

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