import * as migration_20261212_214946_initial from './20261212_214946_initial';
import * as migration_20261212_224557_style_look_fullheight from './20261212_224557_style_look_fullheight';

export const migrations = [
  {
    up: migration_20261212_214946_initial.up,
    down: migration_20261212_214946_initial.down,
    name: '20261212_214946_initial',
  },
  {
    up: migration_20261212_224557_style_look_fullheight.up,
    down: migration_20261212_224557_style_look_fullheight.down,
    name: '20261212_224557_style_look_fullheight'
  },
];
