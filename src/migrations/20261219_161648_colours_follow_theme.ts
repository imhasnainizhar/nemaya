import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_campaign" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "pages_blocks_shop_the_look" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ALTER COLUMN "ink" DROP DEFAULT;
  ALTER TABLE "pages_blocks_drop_countdown" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_shop_the_look" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ALTER COLUMN "background" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ALTER COLUMN "ink" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_drop_countdown" ALTER COLUMN "background" DROP DEFAULT;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_campaign" ALTER COLUMN "background" SET DEFAULT '#2F3624';
  ALTER TABLE "pages_blocks_shop_the_look" ALTER COLUMN "background" SET DEFAULT '#DCE3D3';
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ALTER COLUMN "background" SET DEFAULT '#DDE3D2';
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ALTER COLUMN "ink" SET DEFAULT '#2F3624';
  ALTER TABLE "pages_blocks_drop_countdown" ALTER COLUMN "background" SET DEFAULT '#2F3624';
  ALTER TABLE "_pages_v_blocks_hero_campaign" ALTER COLUMN "background" SET DEFAULT '#2F3624';
  ALTER TABLE "_pages_v_blocks_shop_the_look" ALTER COLUMN "background" SET DEFAULT '#DCE3D3';
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ALTER COLUMN "background" SET DEFAULT '#DDE3D2';
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ALTER COLUMN "ink" SET DEFAULT '#2F3624';
  ALTER TABLE "_pages_v_blocks_drop_countdown" ALTER COLUMN "background" SET DEFAULT '#2F3624';`)
}
