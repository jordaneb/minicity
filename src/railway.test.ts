import { toTopLeft } from './coord';
import { Railway, Train } from './railway';

describe('Train', () => {
    it('should provide the correct coords to the next x and y per stretch', () => {
        const railway = new Railway(5, 5, [
            {
                direction: 'down',
                length: 5
            },
            {
                direction: 'right',
                length: 4
            },
            {
                direction: 'up',
                length: 3
            },
            {
                direction: 'left',
                length: 4
            }
        ]);

        const train = new Train(railway)

        train.sprite = {
            x: toTopLeft(5),
            y: toTopLeft(5)
        } as Phaser.Types.Physics.Arcade.ImageWithDynamicBody

        const nextY = train.getNextY()
        const nextX = train.getNextX()
        expect(nextY).toEqual(toTopLeft(10))
        expect(nextX).toEqual(toTopLeft(5))

        train.currentStretchIndex = 1

        const nextY2 = train.getNextY()
        const nextX2 = train.getNextX()
        expect(nextY2).toEqual(toTopLeft(10))
        expect(nextX2).toEqual(toTopLeft(9))

        train.currentStretchIndex = 2

        const nextY3 = train.getNextY()
        const nextX3 = train.getNextX()
        expect(nextY3).toEqual(toTopLeft(7))
        expect(nextX3).toEqual(toTopLeft(9))

        train.currentStretchIndex = 3

        const nextY4 = train.getNextY()
        const nextX4 = train.getNextX()
        expect(nextY4).toEqual(toTopLeft(7))
        expect(nextX4).toEqual(toTopLeft(5))
    });
})