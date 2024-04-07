import { MAX_HEIGHT, yLimit } from "./const";
import { Block, Schematic } from "./types"
import _ from 'underscore';

export const concreteShack: Schematic = [
    [
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true}
    ],
]

export const river: Schematic = function(): Schematic {
    const river: Schematic = _.times(4, () => {
        return _.times(MAX_HEIGHT, (time: number) => {
            if (time === 3) {
                return {type: 'water', solid: false}
            }

            if (time === 22) {
                return {type: 'water', solid: false}
            }

            return {type: 'water', solid: true}
        })
    })

    return [
        _.times(MAX_HEIGHT, () => ({type: 'concrete-floor', solid: false})),
        ...river,
        _.times(MAX_HEIGHT, () => ({type: 'concrete-floor', solid: false})),
    ]
}()