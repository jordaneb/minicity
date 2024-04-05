export type BlockType = 'dirt' | 'concrete' | 'concrete-floor' | 'none'

export interface Block {
    type: BlockType;
    solid: boolean;
}

export interface Coord {
    x: number;
    y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';