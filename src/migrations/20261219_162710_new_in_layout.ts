import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_new_in_layout" AS ENUM('swiper', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_new_in_layout" AS ENUM('swiper', 'grid');
  ALTER TABLE "pages_blocks_new_in" ADD COLUMN "layout" "enum_pages_blocks_new_in_layout" DEFAULT 'swiper';
  ALTER TABLE "pages_blocks_new_in" ADD COLUMN "clip_overflow" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_new_in" ADD COLUMN "layout" "enum__pages_v_blocks_new_in_layout" DEFAULT 'swiper';
  ALTER TABLE "_pages_v_blocks_new_in" ADD COLUMN "clip_overflow" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_new_in" DROP COLUMN "layout";
  ALTER TABLE "pages_blocks_new_in" DROP COLUMN "clip_overflow";
  ALTER TABLE "_pages_v_blocks_new_in" DROP COLUMN "layout";
  ALTER TABLE "_pages_v_blocks_new_in" DROP COLUMN "clip_overflow";
  DROP TYPE "public"."enum_pages_blocks_new_in_layout";
  DROP TYPE "public"."enum__pages_v_blocks_new_in_layout";`)
}
