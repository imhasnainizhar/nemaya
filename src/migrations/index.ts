import * as migration_20261212_214946_initial from './20261212_214946_initial';
import * as migration_20261212_224557_style_look_fullheight from './20261212_224557_style_look_fullheight';
import * as migration_20261213_001024_orders_stock_stripe from './20261213_001024_orders_stock_stripe';
import * as migration_20261219_153537_add_theme_nav_branding from './20261219_153537_add_theme_nav_branding';
import * as migration_20261219_155935_user_avatar from './20261219_155935_user_avatar';
import * as migration_20261219_160204_contact_feedback from './20261219_160204_contact_feedback';
import * as migration_20261219_160542_newsletter from './20261219_160542_newsletter';
import * as migration_20261219_161648_colours_follow_theme from './20261219_161648_colours_follow_theme';
import * as migration_20261219_162710_new_in_layout from './20261219_162710_new_in_layout';
import * as migration_20261219_175413_section_video from './20261219_175413_section_video';
import * as migration_20261219_181919_hero_backdrop_loop from './20261219_181919_hero_backdrop_loop';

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
    name: '20261213_001024_orders_stock_stripe',
  },
  {
    up: migration_20261219_153537_add_theme_nav_branding.up,
    down: migration_20261219_153537_add_theme_nav_branding.down,
    name: '20261219_153537_add_theme_nav_branding',
  },
  {
    up: migration_20261219_155935_user_avatar.up,
    down: migration_20261219_155935_user_avatar.down,
    name: '20261219_155935_user_avatar',
  },
  {
    up: migration_20261219_160204_contact_feedback.up,
    down: migration_20261219_160204_contact_feedback.down,
    name: '20261219_160204_contact_feedback',
  },
  {
    up: migration_20261219_160542_newsletter.up,
    down: migration_20261219_160542_newsletter.down,
    name: '20261219_160542_newsletter',
  },
  {
    up: migration_20261219_161648_colours_follow_theme.up,
    down: migration_20261219_161648_colours_follow_theme.down,
    name: '20261219_161648_colours_follow_theme',
  },
  {
    up: migration_20261219_162710_new_in_layout.up,
    down: migration_20261219_162710_new_in_layout.down,
    name: '20261219_162710_new_in_layout',
  },
  {
    up: migration_20261219_175413_section_video.up,
    down: migration_20261219_175413_section_video.down,
    name: '20261219_175413_section_video',
  },
  {
    up: migration_20261219_181919_hero_backdrop_loop.up,
    down: migration_20261219_181919_hero_backdrop_loop.down,
    name: '20261219_181919_hero_backdrop_loop'
  },
];
