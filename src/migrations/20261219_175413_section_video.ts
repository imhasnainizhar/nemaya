import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "credit" varchar;
  ALTER TABLE "pages_blocks_hero_campaign" ADD COLUMN "video_id" integer;
  ALTER TABLE "pages_blocks_hero_slides" ADD COLUMN "video_id" integer;
  ALTER TABLE "pages_blocks_image_band" ADD COLUMN "video_id" integer;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD COLUMN "video_id" integer;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD COLUMN "video_id" integer;
  ALTER TABLE "_pages_v_blocks_image_band" ADD COLUMN "video_id" integer;
  ALTER TABLE "pages_blocks_hero_campaign" ADD CONSTRAINT "pages_blocks_hero_campaign_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band" ADD CONSTRAINT "pages_blocks_image_band_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band" ADD CONSTRAINT "_pages_v_blocks_image_band_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_campaign_video_idx" ON "pages_blocks_hero_campaign" USING btree ("video_id");
  CREATE INDEX "pages_blocks_hero_slides_video_idx" ON "pages_blocks_hero_slides" USING btree ("video_id");
  CREATE INDEX "pages_blocks_image_band_video_idx" ON "pages_blocks_image_band" USING btree ("video_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_video_idx" ON "_pages_v_blocks_hero_campaign" USING btree ("video_id");
  CREATE INDEX "_pages_v_blocks_hero_slides_video_idx" ON "_pages_v_blocks_hero_slides" USING btree ("video_id");
  CREATE INDEX "_pages_v_blocks_image_band_video_idx" ON "_pages_v_blocks_image_band" USING btree ("video_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_campaign" DROP CONSTRAINT "pages_blocks_hero_campaign_video_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_hero_slides" DROP CONSTRAINT "pages_blocks_hero_slides_video_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_image_band" DROP CONSTRAINT "pages_blocks_image_band_video_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_campaign" DROP CONSTRAINT "_pages_v_blocks_hero_campaign_video_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP CONSTRAINT "_pages_v_blocks_hero_slides_video_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_image_band" DROP CONSTRAINT "_pages_v_blocks_image_band_video_id_media_id_fk";
  
  DROP INDEX "pages_blocks_hero_campaign_video_idx";
  DROP INDEX "pages_blocks_hero_slides_video_idx";
  DROP INDEX "pages_blocks_image_band_video_idx";
  DROP INDEX "_pages_v_blocks_hero_campaign_video_idx";
  DROP INDEX "_pages_v_blocks_hero_slides_video_idx";
  DROP INDEX "_pages_v_blocks_image_band_video_idx";
  ALTER TABLE "media" DROP COLUMN "credit";
  ALTER TABLE "pages_blocks_hero_campaign" DROP COLUMN "video_id";
  ALTER TABLE "pages_blocks_hero_slides" DROP COLUMN "video_id";
  ALTER TABLE "pages_blocks_image_band" DROP COLUMN "video_id";
  ALTER TABLE "_pages_v_blocks_hero_campaign" DROP COLUMN "video_id";
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP COLUMN "video_id";
  ALTER TABLE "_pages_v_blocks_image_band" DROP COLUMN "video_id";`)
}
