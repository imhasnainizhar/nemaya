import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_campaign" ADD COLUMN "backdrop_loop" boolean DEFAULT true;
  ALTER TABLE "pages_blocks_hero_slides" ADD COLUMN "backdrop_loop" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD COLUMN "backdrop_loop" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD COLUMN "backdrop_loop" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_campaign" DROP COLUMN "backdrop_loop";
  ALTER TABLE "pages_blocks_hero_slides" DROP COLUMN "backdrop_loop";
  ALTER TABLE "_pages_v_blocks_hero_campaign" DROP COLUMN "backdrop_loop";
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP COLUMN "backdrop_loop";`)
}
