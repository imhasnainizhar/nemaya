import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_theme" AS ENUM('organic', 'black', 'white', 'forest', 'mars');
  CREATE TYPE "public"."enum_site_settings_nav_layout" AS ENUM('classic', 'floating', 'dock');
  CREATE TYPE "public"."enum__site_settings_v_version_theme" AS ENUM('organic', 'black', 'white', 'forest', 'mars');
  CREATE TYPE "public"."enum__site_settings_v_version_nav_layout" AS ENUM('classic', 'floating', 'dock');
  ALTER TABLE "site_settings" ADD COLUMN "theme" "enum_site_settings_theme" DEFAULT 'organic';
  ALTER TABLE "site_settings" ADD COLUMN "nav_layout" "enum_site_settings_nav_layout" DEFAULT 'classic';
  ALTER TABLE "site_settings" ADD COLUMN "logo_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "favicon_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "meta_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "meta_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "og_image_id" integer;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_theme" "enum__site_settings_v_version_theme" DEFAULT 'organic';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_nav_layout" "enum__site_settings_v_version_nav_layout" DEFAULT 'classic';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_logo_id" integer;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_favicon_id" integer;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_meta_title" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_meta_description" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_og_image_id" integer;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_og_image_id_media_id_fk" FOREIGN KEY ("og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_favicon_id_media_id_fk" FOREIGN KEY ("version_favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_og_image_id_media_id_fk" FOREIGN KEY ("version_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
  CREATE INDEX "site_settings_og_image_idx" ON "site_settings" USING btree ("og_image_id");
  CREATE INDEX "_site_settings_v_version_version_logo_idx" ON "_site_settings_v" USING btree ("version_logo_id");
  CREATE INDEX "_site_settings_v_version_version_favicon_idx" ON "_site_settings_v" USING btree ("version_favicon_id");
  CREATE INDEX "_site_settings_v_version_version_og_image_idx" ON "_site_settings_v" USING btree ("version_og_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_logo_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_favicon_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_og_image_id_media_id_fk";
  
  ALTER TABLE "_site_settings_v" DROP CONSTRAINT "_site_settings_v_version_logo_id_media_id_fk";
  
  ALTER TABLE "_site_settings_v" DROP CONSTRAINT "_site_settings_v_version_favicon_id_media_id_fk";
  
  ALTER TABLE "_site_settings_v" DROP CONSTRAINT "_site_settings_v_version_og_image_id_media_id_fk";
  
  DROP INDEX "site_settings_logo_idx";
  DROP INDEX "site_settings_favicon_idx";
  DROP INDEX "site_settings_og_image_idx";
  DROP INDEX "_site_settings_v_version_version_logo_idx";
  DROP INDEX "_site_settings_v_version_version_favicon_idx";
  DROP INDEX "_site_settings_v_version_version_og_image_idx";
  ALTER TABLE "site_settings" DROP COLUMN "theme";
  ALTER TABLE "site_settings" DROP COLUMN "nav_layout";
  ALTER TABLE "site_settings" DROP COLUMN "logo_id";
  ALTER TABLE "site_settings" DROP COLUMN "favicon_id";
  ALTER TABLE "site_settings" DROP COLUMN "meta_title";
  ALTER TABLE "site_settings" DROP COLUMN "meta_description";
  ALTER TABLE "site_settings" DROP COLUMN "og_image_id";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_theme";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_nav_layout";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_logo_id";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_favicon_id";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_meta_title";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_meta_description";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_og_image_id";
  DROP TYPE "public"."enum_site_settings_theme";
  DROP TYPE "public"."enum_site_settings_nav_layout";
  DROP TYPE "public"."enum__site_settings_v_version_theme";
  DROP TYPE "public"."enum__site_settings_v_version_nav_layout";`)
}
