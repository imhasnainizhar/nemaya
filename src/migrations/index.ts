import * as migration_20261212_214946_initial from './20261212_214946_initial';
import * as migration_20261212_224557_style_look_fullheight from './20261212_224557_style_look_fullheight';
import * as migration_20261213_001024_orders_stock_stripe from './20261213_001024_orders_stock_stripe';

export const migrations = [
  {
    up: migration_20261212_214946_initial.up,
    down: migration_20261212_214946_initial.down,
    name: '20261212_214946_initial',
  },
  {
    up: migration_20261212_224557_style_look_fullheight.up,
    down: migration_20261212_224557_style_look_fullheight.down,
    name: '20261212_224557_style_look_fullheight',
  },
  {
    up: migration_20261213_001024_orders_stock_stripe.up,
    down: migration_20261213_001024_orders_stock_stripe.down,
    name: '20261213_001024_orders_stock_stripe'
  },
];
