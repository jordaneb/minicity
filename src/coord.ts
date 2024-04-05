

export function toTopLeft(coord: number) {
    return coord * 16
}

export function fromTopLeft(preciseCoord: number) {
    return preciseCoord / 16
}