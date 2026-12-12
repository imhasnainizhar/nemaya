import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_shop_the_look_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_shop_the_look_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_site_settings_style" AS ENUM('modern', 'minimal');
  CREATE TYPE "public"."enum__site_settings_v_version_style" AS ENUM('modern', 'minimal');
  CREATE TABLE "pages_blocks_shop_the_look_spots" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"x" numeric DEFAULT 50,
  	"y" numeric DEFAULT 50
  );
  
  CREATE TABLE "pages_blocks_shop_the_look" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Shop the look',
  	"heading" varchar DEFAULT 'Layered for the cold',
  	"body" varchar,
  	"image_id" integer,
  	"image_side" "enum_pages_blocks_shop_the_look_image_side" DEFAULT 'left',
  	"background" varchar DEFAULT '#DCE3D3',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_shop_the_look_spots" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"x" numeric DEFAULT 50,
  	"y" numeric DEFAULT 50,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_shop_the_look" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Shop the look',
  	"heading" varchar DEFAULT 'Layered for the cold',
  	"body" varchar,
  	"image_id" integer,
  	"image_side" "enum__pages_v_blocks_shop_the_look_image_side" DEFAULT 'left',
  	"background" varchar DEFAULT '#DCE3D3',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_hero_campaign" ADD COLUMN "full_height" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_hero_slides" ADD COLUMN "full_height" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD COLUMN "full_height" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD COLUMN "full_height" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "style" "enum_site_settings_style" DEFAULT 'modern';
  ALTER TABLE "site_settings" ADD COLUMN "minimal_gaps" boolean DEFAULT false;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_style" "enum__site_settings_v_version_style" DEFAULT 'modern';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_minimal_gaps" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_shop_the_look_spots" ADD CONSTRAINT "pages_blocks_shop_the_look_spots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_the_look_spots" ADD CONSTRAINT "pages_blocks_shop_the_look_spots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_shop_the_look"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_the_look" ADD CONSTRAINT "pages_blocks_shop_the_look_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_the_look" ADD CONSTRAINT "pages_blocks_shop_the_look_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_the_look_spots" ADD CONSTRAINT "_pages_v_blocks_shop_the_look_spots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_the_look_spots" ADD CONSTRAINT "_pages_v_blocks_shop_the_look_spots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_shop_the_look"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_the_look" ADD CONSTRAINT "_pages_v_blocks_shop_the_look_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_the_look" ADD CONSTRAINT "_pages_v_blocks_shop_the_look_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_shop_the_look_spots_order_idx" ON "pages_blocks_shop_the_look_spots" USING btree ("_order");
  CREATE INDEX "pages_blocks_shop_the_look_spots_parent_id_idx" ON "pages_blocks_shop_the_look_spots" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_shop_the_look_spots_product_idx" ON "pages_blocks_shop_the_look_spots" USING btree ("product_id");
  CREATE INDEX "pages_blocks_shop_the_look_order_idx" ON "pages_blocks_shop_the_look" USING btree ("_order");
  CREATE INDEX "pages_blocks_shop_the_look_parent_id_idx" ON "pages_blocks_shop_the_look" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_shop_the_look_path_idx" ON "pages_blocks_shop_the_look" USING btree ("_path");
  CREATE INDEX "pages_blocks_shop_the_look_image_idx" ON "pages_blocks_shop_the_look" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_shop_the_look_spots_order_idx" ON "_pages_v_blocks_shop_the_look_spots" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_shop_the_look_spots_parent_id_idx" ON "_pages_v_blocks_shop_the_look_spots" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_shop_the_look_spots_product_idx" ON "_pages_v_blocks_shop_the_look_spots" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_shop_the_look_order_idx" ON "_pages_v_blocks_shop_the_look" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_shop_the_look_parent_id_idx" ON "_pages_v_blocks_shop_the_look" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_shop_the_look_path_idx" ON "_pages_v_blocks_shop_the_look" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_shop_the_look_image_idx" ON "_pages_v_blocks_shop_the_look" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_shop_the_look_spots" CASCADE;
  DROP TABLE "pages_blocks_shop_the_look" CASCADE;
  DROP TABLE "_pages_v_blocks_shop_the_look_spots" CASCADE;
  DROP TABLE "_pages_v_blocks_shop_the_look" CASCADE;
  ALTER TABLE "pages_blocks_hero_campaign" DROP COLUMN "full_height";
  ALTER TABLE "pages_blocks_hero_slides" DROP COLUMN "full_height";
  ALTER TABLE "_pages_v_blocks_hero_campaign" DROP COLUMN "full_height";
  ALTER TABLE "_pages_v_blocks_hero_slides" DROP COLUMN "full_height";
  ALTER TABLE "site_settings" DROP COLUMN "style";
  ALTER TABLE "site_settings" DROP COLUMN "minimal_gaps";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_style";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_minimal_gaps";
  DROP TYPE "public"."enum_pages_blocks_shop_the_look_image_side";
  DROP TYPE "public"."enum__pages_v_blocks_shop_the_look_image_side";
  DROP TYPE "public"."enum_site_settings_style";
  DROP TYPE "public"."enum__site_settings_v_version_style";`)
}
