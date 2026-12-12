import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('customer', 'admin');
  CREATE TYPE "public"."enum_products_colours_colour" AS ENUM('bark', 'sand', 'linen', 'moss', 'clay', 'stone', 'sage', 'ochre');
  CREATE TYPE "public"."enum_products_sizes" AS ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size');
  CREATE TYPE "public"."enum_products_sold_out_sizes" AS ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size');
  CREATE TYPE "public"."enum_orders_items_colour" AS ENUM('bark', 'sand', 'linen', 'moss', 'clay', 'stone', 'sage', 'ochre');
  CREATE TYPE "public"."enum_orders_items_size" AS ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size');
  CREATE TYPE "public"."enum_orders_status" AS ENUM('placed', 'packed', 'shipped', 'delivered');
  CREATE TYPE "public"."enum_pages_blocks_hero_slides_seconds" AS ENUM('4', '6', '8');
  CREATE TYPE "public"."enum_pages_blocks_shop_by_colour_colours_colour" AS ENUM('bark', 'sand', 'linen', 'moss', 'clay', 'stone', 'sage', 'ochre');
  CREATE TYPE "public"."enum_pages_kind" AS ENUM('landing', 'help');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_slides_seconds" AS ENUM('4', '6', '8');
  CREATE TYPE "public"."enum__pages_v_blocks_shop_by_colour_colours_colour" AS ENUM('bark', 'sand', 'linen', 'moss', 'clay', 'stone', 'sage', 'ochre');
  CREATE TYPE "public"."enum__pages_v_version_kind" AS ENUM('landing', 'help');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_site_settings_currency" AS ENUM('USD', 'EUR', 'GBP');
  CREATE TYPE "public"."enum_site_settings_motion" AS ENUM('full', 'calm');
  CREATE TYPE "public"."enum_site_settings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_settings_v_version_currency" AS ENUM('USD', 'EUR', 'GBP');
  CREATE TYPE "public"."enum__site_settings_v_version_motion" AS ENUM('full', 'calm');
  CREATE TYPE "public"."enum__site_settings_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "subscribers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'customer' NOT NULL,
  	"newsletter" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"products_id" integer
  );
  
  CREATE TABLE "sessions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"token_hash" varchar NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "login_codes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"code_hash" varchar NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL,
  	"attempts" numeric DEFAULT 0 NOT NULL,
  	"used_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"blurb" varchar,
  	"order" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "edits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"season" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"background" varchar DEFAULT '#2F3624' NOT NULL,
  	"ink" varchar DEFAULT '#F2F0E9' NOT NULL,
  	"muted" varchar DEFAULT '#C9D1B8' NOT NULL,
  	"order" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "edits_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "products_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" "enum_products_colours_colour" NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "products_sizes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_sizes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products_sold_out_sizes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_sold_out_sizes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"category_id" integer NOT NULL,
  	"price" numeric NOT NULL,
  	"compare_at_price" numeric,
  	"description" varchar NOT NULL,
  	"material" varchar NOT NULL,
  	"cutout_id" integer,
  	"released_at" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"edits_id" integer
  );
  
  CREATE TABLE "orders_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"colour" "enum_orders_items_colour" NOT NULL,
  	"size" "enum_orders_items_size" NOT NULL,
  	"quantity" numeric NOT NULL,
  	"unit_price" numeric NOT NULL
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"customer_id" integer NOT NULL,
  	"email" varchar NOT NULL,
  	"status" "enum_orders_status" DEFAULT 'placed' NOT NULL,
  	"subtotal" numeric NOT NULL,
  	"shipping" numeric NOT NULL,
  	"total" numeric NOT NULL,
  	"ship_to" varchar NOT NULL,
  	"placed_at" timestamp(3) with time zone NOT NULL,
  	"shipped_at" timestamp(3) with time zone,
  	"delivered_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pages_blocks_text_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Heading',
  	"body" varchar,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_campaign_hotspots" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"x" numeric,
  	"y" numeric
  );
  
  CREATE TABLE "pages_blocks_hero_campaign" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Autumn 2026 · New collection',
  	"headline" varchar DEFAULT 'Earth Tones',
  	"cta_label" varchar DEFAULT 'Shop the collection',
  	"cta_edit_id" integer,
  	"background" varchar DEFAULT '#2F3624',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"seconds" "enum_pages_blocks_hero_slides_seconds" DEFAULT '6',
  	"autoplay" boolean DEFAULT true,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_ticker_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_ticker" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_category_tiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Shop by category',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Made slow',
  	"heading" varchar DEFAULT 'Dyed after it is sewn',
  	"body" varchar,
  	"edit_id" integer,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_new_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'New in',
  	"limit" numeric DEFAULT 4,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_collections_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Collections',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lookbook" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Lookbook',
  	"heading" varchar DEFAULT 'Worn in, all week',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_material_facts_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_material_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'What it is made of',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_shop_by_colour_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" "enum_pages_blocks_shop_by_colour_colours_colour",
  	"product_id" integer,
  	"blurb" varchar,
  	"background" varchar DEFAULT '#DDE3D2',
  	"ink" varchar DEFAULT '#2F3624'
  );
  
  CREATE TABLE "pages_blocks_shop_by_colour" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_expanding_collections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Collections',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_category_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Shop by category',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_drop_countdown" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Next drop',
  	"title" varchar,
  	"goes_live_at" timestamp(3) with time zone,
  	"note" varchar,
  	"background" varchar DEFAULT '#2F3624',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_before_after_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_before_after" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Garment dyed',
  	"heading" varchar DEFAULT 'Dyed after it is sewn.',
  	"body" varchar,
  	"before_id" integer,
  	"before_label" varchar DEFAULT 'Undyed',
  	"after_id" integer,
  	"after_label" varchar DEFAULT 'Moss dye',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_review_ticker_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"city" varchar,
  	"product_id" integer,
  	"rating" numeric DEFAULT 5,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_review_ticker" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Reviews',
  	"heading" varchar DEFAULT 'Worn in, by you',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_card_stack_picks" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"picked_by" varchar
  );
  
  CREATE TABLE "pages_blocks_card_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Staff picks',
  	"heading" varchar DEFAULT 'What we''re wearing this week',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_big_type_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_big_type" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"line_one" varchar DEFAULT 'Made slow.',
  	"line_two" varchar DEFAULT 'Worn daily.',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"kind" "enum_pages_kind" DEFAULT 'landing',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"edits_id" integer,
  	"products_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_text_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Heading',
  	"body" varchar,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_campaign_hotspots" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"x" numeric,
  	"y" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_campaign" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Autumn 2026 · New collection',
  	"headline" varchar DEFAULT 'Earth Tones',
  	"cta_label" varchar DEFAULT 'Shop the collection',
  	"cta_edit_id" integer,
  	"background" varchar DEFAULT '#2F3624',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"seconds" "enum__pages_v_blocks_hero_slides_seconds" DEFAULT '6',
  	"autoplay" boolean DEFAULT true,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_ticker_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_ticker" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_category_tiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Shop by category',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Made slow',
  	"heading" varchar DEFAULT 'Dyed after it is sewn',
  	"body" varchar,
  	"edit_id" integer,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_new_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'New in',
  	"limit" numeric DEFAULT 4,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_collections_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Collections',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lookbook" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Lookbook',
  	"heading" varchar DEFAULT 'Worn in, all week',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_material_facts_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_material_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'What it is made of',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_shop_by_colour_colours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"colour" "enum__pages_v_blocks_shop_by_colour_colours_colour",
  	"product_id" integer,
  	"blurb" varchar,
  	"background" varchar DEFAULT '#DDE3D2',
  	"ink" varchar DEFAULT '#2F3624',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_shop_by_colour" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_expanding_collections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Collections',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_category_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Shop by category',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_drop_countdown" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Next drop',
  	"title" varchar,
  	"goes_live_at" timestamp(3) with time zone,
  	"note" varchar,
  	"background" varchar DEFAULT '#2F3624',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_before_after_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_before_after" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Garment dyed',
  	"heading" varchar DEFAULT 'Dyed after it is sewn.',
  	"body" varchar,
  	"before_id" integer,
  	"before_label" varchar DEFAULT 'Undyed',
  	"after_id" integer,
  	"after_label" varchar DEFAULT 'Moss dye',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_review_ticker_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"city" varchar,
  	"product_id" integer,
  	"rating" numeric DEFAULT 5,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_review_ticker" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Reviews',
  	"heading" varchar DEFAULT 'Worn in, by you',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_stack_picks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"picked_by" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_stack" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Staff picks',
  	"heading" varchar DEFAULT 'What we''re wearing this week',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_big_type_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_big_type" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"line_one" varchar DEFAULT 'Made slow.',
  	"line_two" varchar DEFAULT 'Worn daily.',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_kind" "enum__pages_v_version_kind" DEFAULT 'landing',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"edits_id" integer,
  	"products_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subscribers_id" integer,
  	"users_id" integer,
  	"sessions_id" integer,
  	"login_codes_id" integer,
  	"media_id" integer,
  	"categories_id" integer,
  	"edits_id" integer,
  	"products_id" integer,
  	"orders_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"store_name" varchar DEFAULT 'nemaya',
  	"announcement" varchar DEFAULT 'Earth Tones is out now · Organic cotton, European flax, recycled fill · Made slow, in small runs',
  	"free_shipping_from" numeric DEFAULT 10000,
  	"shipping_fee" numeric DEFAULT 800,
  	"currency" "enum_site_settings_currency" DEFAULT 'USD',
  	"transparent_nav" boolean DEFAULT true,
  	"motion" "enum_site_settings_motion" DEFAULT 'full',
  	"_status" "enum_site_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_store_name" varchar DEFAULT 'nemaya',
  	"version_announcement" varchar DEFAULT 'Earth Tones is out now · Organic cotton, European flax, recycled fill · Made slow, in small runs',
  	"version_free_shipping_from" numeric DEFAULT 10000,
  	"version_shipping_fee" numeric DEFAULT 800,
  	"version_currency" "enum__site_settings_v_version_currency" DEFAULT 'USD',
  	"version_transparent_nav" boolean DEFAULT true,
  	"version_motion" "enum__site_settings_v_version_motion" DEFAULT 'full',
  	"version__status" "enum__site_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "edits_rels" ADD CONSTRAINT "edits_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "edits_rels" ADD CONSTRAINT "edits_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_colours" ADD CONSTRAINT "products_colours_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_colours" ADD CONSTRAINT "products_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_sizes" ADD CONSTRAINT "products_sizes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_sold_out_sizes" ADD CONSTRAINT "products_sold_out_sizes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_cutout_id_media_id_fk" FOREIGN KEY ("cutout_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_edits_fk" FOREIGN KEY ("edits_id") REFERENCES "public"."edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_text_section" ADD CONSTRAINT "pages_blocks_text_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_campaign_hotspots" ADD CONSTRAINT "pages_blocks_hero_campaign_hotspots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_campaign_hotspots" ADD CONSTRAINT "pages_blocks_hero_campaign_hotspots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_campaign"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_campaign" ADD CONSTRAINT "pages_blocks_hero_campaign_cta_edit_id_edits_id_fk" FOREIGN KEY ("cta_edit_id") REFERENCES "public"."edits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_campaign" ADD CONSTRAINT "pages_blocks_hero_campaign_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_ticker_items" ADD CONSTRAINT "pages_blocks_ticker_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_ticker"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_ticker" ADD CONSTRAINT "pages_blocks_ticker_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_category_tiles" ADD CONSTRAINT "pages_blocks_category_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band" ADD CONSTRAINT "pages_blocks_image_band_edit_id_edits_id_fk" FOREIGN KEY ("edit_id") REFERENCES "public"."edits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band" ADD CONSTRAINT "pages_blocks_image_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_new_in" ADD CONSTRAINT "pages_blocks_new_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_collections_feature" ADD CONSTRAINT "pages_blocks_collections_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lookbook" ADD CONSTRAINT "pages_blocks_lookbook_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_material_facts_facts" ADD CONSTRAINT "pages_blocks_material_facts_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_material_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_material_facts" ADD CONSTRAINT "pages_blocks_material_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ADD CONSTRAINT "pages_blocks_shop_by_colour_colours_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_by_colour_colours" ADD CONSTRAINT "pages_blocks_shop_by_colour_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_shop_by_colour"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_shop_by_colour" ADD CONSTRAINT "pages_blocks_shop_by_colour_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_expanding_collections" ADD CONSTRAINT "pages_blocks_expanding_collections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_category_index" ADD CONSTRAINT "pages_blocks_category_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_drop_countdown" ADD CONSTRAINT "pages_blocks_drop_countdown_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_before_after_steps" ADD CONSTRAINT "pages_blocks_before_after_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_before_after"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_before_after" ADD CONSTRAINT "pages_blocks_before_after_before_id_media_id_fk" FOREIGN KEY ("before_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_before_after" ADD CONSTRAINT "pages_blocks_before_after_after_id_media_id_fk" FOREIGN KEY ("after_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_before_after" ADD CONSTRAINT "pages_blocks_before_after_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_review_ticker_reviews" ADD CONSTRAINT "pages_blocks_review_ticker_reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_review_ticker_reviews" ADD CONSTRAINT "pages_blocks_review_ticker_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_review_ticker"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_review_ticker" ADD CONSTRAINT "pages_blocks_review_ticker_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_stack_picks" ADD CONSTRAINT "pages_blocks_card_stack_picks_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_stack_picks" ADD CONSTRAINT "pages_blocks_card_stack_picks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_card_stack"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_stack" ADD CONSTRAINT "pages_blocks_card_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_big_type_facts" ADD CONSTRAINT "pages_blocks_big_type_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_big_type"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_big_type" ADD CONSTRAINT "pages_blocks_big_type_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_edits_fk" FOREIGN KEY ("edits_id") REFERENCES "public"."edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_text_section" ADD CONSTRAINT "_pages_v_blocks_text_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_campaign_hotspots" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_hotspots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_campaign"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_campaign_hotspots" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_hotspots_product_id_p_b6e30f14_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_cta_edit_id_edits_id_fk" FOREIGN KEY ("cta_edit_id") REFERENCES "public"."edits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_campaign" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_ticker_items" ADD CONSTRAINT "_pages_v_blocks_ticker_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_ticker"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_ticker" ADD CONSTRAINT "_pages_v_blocks_ticker_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_category_tiles" ADD CONSTRAINT "_pages_v_blocks_category_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band" ADD CONSTRAINT "_pages_v_blocks_image_band_edit_id_edits_id_fk" FOREIGN KEY ("edit_id") REFERENCES "public"."edits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band" ADD CONSTRAINT "_pages_v_blocks_image_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_new_in" ADD CONSTRAINT "_pages_v_blocks_new_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collections_feature" ADD CONSTRAINT "_pages_v_blocks_collections_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lookbook" ADD CONSTRAINT "_pages_v_blocks_lookbook_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_material_facts_facts" ADD CONSTRAINT "_pages_v_blocks_material_facts_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_material_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_material_facts" ADD CONSTRAINT "_pages_v_blocks_material_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ADD CONSTRAINT "_pages_v_blocks_shop_by_colour_colours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_shop_by_colour"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_by_colour_colours" ADD CONSTRAINT "_pages_v_blocks_shop_by_colour_colours_product_id_p_49e23c8b_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_shop_by_colour" ADD CONSTRAINT "_pages_v_blocks_shop_by_colour_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_expanding_collections" ADD CONSTRAINT "_pages_v_blocks_expanding_collections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_category_index" ADD CONSTRAINT "_pages_v_blocks_category_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_drop_countdown" ADD CONSTRAINT "_pages_v_blocks_drop_countdown_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_before_after_steps" ADD CONSTRAINT "_pages_v_blocks_before_after_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_before_after"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_before_after" ADD CONSTRAINT "_pages_v_blocks_before_after_before_id_media_id_fk" FOREIGN KEY ("before_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_before_after" ADD CONSTRAINT "_pages_v_blocks_before_after_after_id_media_id_fk" FOREIGN KEY ("after_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_before_after" ADD CONSTRAINT "_pages_v_blocks_before_after_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_review_ticker_reviews" ADD CONSTRAINT "_pages_v_blocks_review_ticker_reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_review_ticker_reviews" ADD CONSTRAINT "_pages_v_blocks_review_ticker_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_review_ticker"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_review_ticker" ADD CONSTRAINT "_pages_v_blocks_review_ticker_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_stack_picks" ADD CONSTRAINT "_pages_v_blocks_card_stack_picks_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_stack_picks" ADD CONSTRAINT "_pages_v_blocks_card_stack_picks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_card_stack"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_stack" ADD CONSTRAINT "_pages_v_blocks_card_stack_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_big_type_facts" ADD CONSTRAINT "_pages_v_blocks_big_type_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_big_type"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_big_type" ADD CONSTRAINT "_pages_v_blocks_big_type_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_edits_fk" FOREIGN KEY ("edits_id") REFERENCES "public"."edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sessions_fk" FOREIGN KEY ("sessions_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_login_codes_fk" FOREIGN KEY ("login_codes_id") REFERENCES "public"."login_codes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_edits_fk" FOREIGN KEY ("edits_id") REFERENCES "public"."edits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "subscribers_email_idx" ON "subscribers" USING btree ("email");
  CREATE INDEX "subscribers_updated_at_idx" ON "subscribers" USING btree ("updated_at");
  CREATE INDEX "subscribers_created_at_idx" ON "subscribers" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_products_id_idx" ON "users_rels" USING btree ("products_id");
  CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");
  CREATE UNIQUE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");
  CREATE INDEX "sessions_expires_at_idx" ON "sessions" USING btree ("expires_at");
  CREATE INDEX "sessions_updated_at_idx" ON "sessions" USING btree ("updated_at");
  CREATE INDEX "sessions_created_at_idx" ON "sessions" USING btree ("created_at");
  CREATE INDEX "login_codes_email_idx" ON "login_codes" USING btree ("email");
  CREATE INDEX "login_codes_updated_at_idx" ON "login_codes" USING btree ("updated_at");
  CREATE INDEX "login_codes_created_at_idx" ON "login_codes" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE UNIQUE INDEX "edits_slug_idx" ON "edits" USING btree ("slug");
  CREATE INDEX "edits_updated_at_idx" ON "edits" USING btree ("updated_at");
  CREATE INDEX "edits_created_at_idx" ON "edits" USING btree ("created_at");
  CREATE INDEX "edits_rels_order_idx" ON "edits_rels" USING btree ("order");
  CREATE INDEX "edits_rels_parent_idx" ON "edits_rels" USING btree ("parent_id");
  CREATE INDEX "edits_rels_path_idx" ON "edits_rels" USING btree ("path");
  CREATE INDEX "edits_rels_media_id_idx" ON "edits_rels" USING btree ("media_id");
  CREATE INDEX "products_colours_order_idx" ON "products_colours" USING btree ("_order");
  CREATE INDEX "products_colours_parent_id_idx" ON "products_colours" USING btree ("_parent_id");
  CREATE INDEX "products_colours_image_idx" ON "products_colours" USING btree ("image_id");
  CREATE INDEX "products_sizes_order_idx" ON "products_sizes" USING btree ("order");
  CREATE INDEX "products_sizes_parent_idx" ON "products_sizes" USING btree ("parent_id");
  CREATE INDEX "products_sold_out_sizes_order_idx" ON "products_sold_out_sizes" USING btree ("order");
  CREATE INDEX "products_sold_out_sizes_parent_idx" ON "products_sold_out_sizes" USING btree ("parent_id");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_category_idx" ON "products" USING btree ("category_id");
  CREATE INDEX "products_cutout_idx" ON "products" USING btree ("cutout_id");
  CREATE INDEX "products_released_at_idx" ON "products" USING btree ("released_at");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE INDEX "products_rels_order_idx" ON "products_rels" USING btree ("order");
  CREATE INDEX "products_rels_parent_idx" ON "products_rels" USING btree ("parent_id");
  CREATE INDEX "products_rels_path_idx" ON "products_rels" USING btree ("path");
  CREATE INDEX "products_rels_edits_id_idx" ON "products_rels" USING btree ("edits_id");
  CREATE INDEX "orders_items_order_idx" ON "orders_items" USING btree ("_order");
  CREATE INDEX "orders_items_parent_id_idx" ON "orders_items" USING btree ("_parent_id");
  CREATE INDEX "orders_items_product_idx" ON "orders_items" USING btree ("product_id");
  CREATE UNIQUE INDEX "orders_number_idx" ON "orders" USING btree ("number");
  CREATE INDEX "orders_customer_idx" ON "orders" USING btree ("customer_id");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "pages_blocks_text_section_order_idx" ON "pages_blocks_text_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_text_section_parent_id_idx" ON "pages_blocks_text_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_text_section_path_idx" ON "pages_blocks_text_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_campaign_hotspots_order_idx" ON "pages_blocks_hero_campaign_hotspots" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_campaign_hotspots_parent_id_idx" ON "pages_blocks_hero_campaign_hotspots" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_campaign_hotspots_product_idx" ON "pages_blocks_hero_campaign_hotspots" USING btree ("product_id");
  CREATE INDEX "pages_blocks_hero_campaign_order_idx" ON "pages_blocks_hero_campaign" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_campaign_parent_id_idx" ON "pages_blocks_hero_campaign" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_campaign_path_idx" ON "pages_blocks_hero_campaign" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_campaign_cta_edit_idx" ON "pages_blocks_hero_campaign" USING btree ("cta_edit_id");
  CREATE INDEX "pages_blocks_hero_slides_order_idx" ON "pages_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_slides_parent_id_idx" ON "pages_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_slides_path_idx" ON "pages_blocks_hero_slides" USING btree ("_path");
  CREATE INDEX "pages_blocks_ticker_items_order_idx" ON "pages_blocks_ticker_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_ticker_items_parent_id_idx" ON "pages_blocks_ticker_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_ticker_order_idx" ON "pages_blocks_ticker" USING btree ("_order");
  CREATE INDEX "pages_blocks_ticker_parent_id_idx" ON "pages_blocks_ticker" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_ticker_path_idx" ON "pages_blocks_ticker" USING btree ("_path");
  CREATE INDEX "pages_blocks_category_tiles_order_idx" ON "pages_blocks_category_tiles" USING btree ("_order");
  CREATE INDEX "pages_blocks_category_tiles_parent_id_idx" ON "pages_blocks_category_tiles" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_category_tiles_path_idx" ON "pages_blocks_category_tiles" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_band_order_idx" ON "pages_blocks_image_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_band_parent_id_idx" ON "pages_blocks_image_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_band_path_idx" ON "pages_blocks_image_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_band_edit_idx" ON "pages_blocks_image_band" USING btree ("edit_id");
  CREATE INDEX "pages_blocks_new_in_order_idx" ON "pages_blocks_new_in" USING btree ("_order");
  CREATE INDEX "pages_blocks_new_in_parent_id_idx" ON "pages_blocks_new_in" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_new_in_path_idx" ON "pages_blocks_new_in" USING btree ("_path");
  CREATE INDEX "pages_blocks_collections_feature_order_idx" ON "pages_blocks_collections_feature" USING btree ("_order");
  CREATE INDEX "pages_blocks_collections_feature_parent_id_idx" ON "pages_blocks_collections_feature" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_collections_feature_path_idx" ON "pages_blocks_collections_feature" USING btree ("_path");
  CREATE INDEX "pages_blocks_lookbook_order_idx" ON "pages_blocks_lookbook" USING btree ("_order");
  CREATE INDEX "pages_blocks_lookbook_parent_id_idx" ON "pages_blocks_lookbook" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lookbook_path_idx" ON "pages_blocks_lookbook" USING btree ("_path");
  CREATE INDEX "pages_blocks_material_facts_facts_order_idx" ON "pages_blocks_material_facts_facts" USING btree ("_order");
  CREATE INDEX "pages_blocks_material_facts_facts_parent_id_idx" ON "pages_blocks_material_facts_facts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_material_facts_order_idx" ON "pages_blocks_material_facts" USING btree ("_order");
  CREATE INDEX "pages_blocks_material_facts_parent_id_idx" ON "pages_blocks_material_facts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_material_facts_path_idx" ON "pages_blocks_material_facts" USING btree ("_path");
  CREATE INDEX "pages_blocks_shop_by_colour_colours_order_idx" ON "pages_blocks_shop_by_colour_colours" USING btree ("_order");
  CREATE INDEX "pages_blocks_shop_by_colour_colours_parent_id_idx" ON "pages_blocks_shop_by_colour_colours" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_shop_by_colour_colours_product_idx" ON "pages_blocks_shop_by_colour_colours" USING btree ("product_id");
  CREATE INDEX "pages_blocks_shop_by_colour_order_idx" ON "pages_blocks_shop_by_colour" USING btree ("_order");
  CREATE INDEX "pages_blocks_shop_by_colour_parent_id_idx" ON "pages_blocks_shop_by_colour" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_shop_by_colour_path_idx" ON "pages_blocks_shop_by_colour" USING btree ("_path");
  CREATE INDEX "pages_blocks_expanding_collections_order_idx" ON "pages_blocks_expanding_collections" USING btree ("_order");
  CREATE INDEX "pages_blocks_expanding_collections_parent_id_idx" ON "pages_blocks_expanding_collections" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_expanding_collections_path_idx" ON "pages_blocks_expanding_collections" USING btree ("_path");
  CREATE INDEX "pages_blocks_category_index_order_idx" ON "pages_blocks_category_index" USING btree ("_order");
  CREATE INDEX "pages_blocks_category_index_parent_id_idx" ON "pages_blocks_category_index" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_category_index_path_idx" ON "pages_blocks_category_index" USING btree ("_path");
  CREATE INDEX "pages_blocks_drop_countdown_order_idx" ON "pages_blocks_drop_countdown" USING btree ("_order");
  CREATE INDEX "pages_blocks_drop_countdown_parent_id_idx" ON "pages_blocks_drop_countdown" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_drop_countdown_path_idx" ON "pages_blocks_drop_countdown" USING btree ("_path");
  CREATE INDEX "pages_blocks_before_after_steps_order_idx" ON "pages_blocks_before_after_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_before_after_steps_parent_id_idx" ON "pages_blocks_before_after_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_before_after_order_idx" ON "pages_blocks_before_after" USING btree ("_order");
  CREATE INDEX "pages_blocks_before_after_parent_id_idx" ON "pages_blocks_before_after" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_before_after_path_idx" ON "pages_blocks_before_after" USING btree ("_path");
  CREATE INDEX "pages_blocks_before_after_before_idx" ON "pages_blocks_before_after" USING btree ("before_id");
  CREATE INDEX "pages_blocks_before_after_after_idx" ON "pages_blocks_before_after" USING btree ("after_id");
  CREATE INDEX "pages_blocks_review_ticker_reviews_order_idx" ON "pages_blocks_review_ticker_reviews" USING btree ("_order");
  CREATE INDEX "pages_blocks_review_ticker_reviews_parent_id_idx" ON "pages_blocks_review_ticker_reviews" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_review_ticker_reviews_product_idx" ON "pages_blocks_review_ticker_reviews" USING btree ("product_id");
  CREATE INDEX "pages_blocks_review_ticker_order_idx" ON "pages_blocks_review_ticker" USING btree ("_order");
  CREATE INDEX "pages_blocks_review_ticker_parent_id_idx" ON "pages_blocks_review_ticker" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_review_ticker_path_idx" ON "pages_blocks_review_ticker" USING btree ("_path");
  CREATE INDEX "pages_blocks_card_stack_picks_order_idx" ON "pages_blocks_card_stack_picks" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_stack_picks_parent_id_idx" ON "pages_blocks_card_stack_picks" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_stack_picks_product_idx" ON "pages_blocks_card_stack_picks" USING btree ("product_id");
  CREATE INDEX "pages_blocks_card_stack_order_idx" ON "pages_blocks_card_stack" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_stack_parent_id_idx" ON "pages_blocks_card_stack" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_stack_path_idx" ON "pages_blocks_card_stack" USING btree ("_path");
  CREATE INDEX "pages_blocks_big_type_facts_order_idx" ON "pages_blocks_big_type_facts" USING btree ("_order");
  CREATE INDEX "pages_blocks_big_type_facts_parent_id_idx" ON "pages_blocks_big_type_facts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_big_type_order_idx" ON "pages_blocks_big_type" USING btree ("_order");
  CREATE INDEX "pages_blocks_big_type_parent_id_idx" ON "pages_blocks_big_type" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_big_type_path_idx" ON "pages_blocks_big_type" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_edits_id_idx" ON "pages_rels" USING btree ("edits_id");
  CREATE INDEX "pages_rels_products_id_idx" ON "pages_rels" USING btree ("products_id");
  CREATE INDEX "_pages_v_blocks_text_section_order_idx" ON "_pages_v_blocks_text_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_text_section_parent_id_idx" ON "_pages_v_blocks_text_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_text_section_path_idx" ON "_pages_v_blocks_text_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_campaign_hotspots_order_idx" ON "_pages_v_blocks_hero_campaign_hotspots" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_campaign_hotspots_parent_id_idx" ON "_pages_v_blocks_hero_campaign_hotspots" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_hotspots_product_idx" ON "_pages_v_blocks_hero_campaign_hotspots" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_order_idx" ON "_pages_v_blocks_hero_campaign" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_campaign_parent_id_idx" ON "_pages_v_blocks_hero_campaign" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_path_idx" ON "_pages_v_blocks_hero_campaign" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_campaign_cta_edit_idx" ON "_pages_v_blocks_hero_campaign" USING btree ("cta_edit_id");
  CREATE INDEX "_pages_v_blocks_hero_slides_order_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_slides_parent_id_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slides_path_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_ticker_items_order_idx" ON "_pages_v_blocks_ticker_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_ticker_items_parent_id_idx" ON "_pages_v_blocks_ticker_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_ticker_order_idx" ON "_pages_v_blocks_ticker" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_ticker_parent_id_idx" ON "_pages_v_blocks_ticker" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_ticker_path_idx" ON "_pages_v_blocks_ticker" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_category_tiles_order_idx" ON "_pages_v_blocks_category_tiles" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_category_tiles_parent_id_idx" ON "_pages_v_blocks_category_tiles" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_category_tiles_path_idx" ON "_pages_v_blocks_category_tiles" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_band_order_idx" ON "_pages_v_blocks_image_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_band_parent_id_idx" ON "_pages_v_blocks_image_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_band_path_idx" ON "_pages_v_blocks_image_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_band_edit_idx" ON "_pages_v_blocks_image_band" USING btree ("edit_id");
  CREATE INDEX "_pages_v_blocks_new_in_order_idx" ON "_pages_v_blocks_new_in" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_new_in_parent_id_idx" ON "_pages_v_blocks_new_in" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_new_in_path_idx" ON "_pages_v_blocks_new_in" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_collections_feature_order_idx" ON "_pages_v_blocks_collections_feature" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_collections_feature_parent_id_idx" ON "_pages_v_blocks_collections_feature" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_collections_feature_path_idx" ON "_pages_v_blocks_collections_feature" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lookbook_order_idx" ON "_pages_v_blocks_lookbook" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lookbook_parent_id_idx" ON "_pages_v_blocks_lookbook" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lookbook_path_idx" ON "_pages_v_blocks_lookbook" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_material_facts_facts_order_idx" ON "_pages_v_blocks_material_facts_facts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_material_facts_facts_parent_id_idx" ON "_pages_v_blocks_material_facts_facts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_material_facts_order_idx" ON "_pages_v_blocks_material_facts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_material_facts_parent_id_idx" ON "_pages_v_blocks_material_facts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_material_facts_path_idx" ON "_pages_v_blocks_material_facts" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_colours_order_idx" ON "_pages_v_blocks_shop_by_colour_colours" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_colours_parent_id_idx" ON "_pages_v_blocks_shop_by_colour_colours" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_colours_product_idx" ON "_pages_v_blocks_shop_by_colour_colours" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_order_idx" ON "_pages_v_blocks_shop_by_colour" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_parent_id_idx" ON "_pages_v_blocks_shop_by_colour" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_shop_by_colour_path_idx" ON "_pages_v_blocks_shop_by_colour" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_expanding_collections_order_idx" ON "_pages_v_blocks_expanding_collections" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_expanding_collections_parent_id_idx" ON "_pages_v_blocks_expanding_collections" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_expanding_collections_path_idx" ON "_pages_v_blocks_expanding_collections" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_category_index_order_idx" ON "_pages_v_blocks_category_index" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_category_index_parent_id_idx" ON "_pages_v_blocks_category_index" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_category_index_path_idx" ON "_pages_v_blocks_category_index" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_drop_countdown_order_idx" ON "_pages_v_blocks_drop_countdown" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_drop_countdown_parent_id_idx" ON "_pages_v_blocks_drop_countdown" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_drop_countdown_path_idx" ON "_pages_v_blocks_drop_countdown" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_before_after_steps_order_idx" ON "_pages_v_blocks_before_after_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_before_after_steps_parent_id_idx" ON "_pages_v_blocks_before_after_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_before_after_order_idx" ON "_pages_v_blocks_before_after" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_before_after_parent_id_idx" ON "_pages_v_blocks_before_after" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_before_after_path_idx" ON "_pages_v_blocks_before_after" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_before_after_before_idx" ON "_pages_v_blocks_before_after" USING btree ("before_id");
  CREATE INDEX "_pages_v_blocks_before_after_after_idx" ON "_pages_v_blocks_before_after" USING btree ("after_id");
  CREATE INDEX "_pages_v_blocks_review_ticker_reviews_order_idx" ON "_pages_v_blocks_review_ticker_reviews" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_review_ticker_reviews_parent_id_idx" ON "_pages_v_blocks_review_ticker_reviews" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_review_ticker_reviews_product_idx" ON "_pages_v_blocks_review_ticker_reviews" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_review_ticker_order_idx" ON "_pages_v_blocks_review_ticker" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_review_ticker_parent_id_idx" ON "_pages_v_blocks_review_ticker" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_review_ticker_path_idx" ON "_pages_v_blocks_review_ticker" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_card_stack_picks_order_idx" ON "_pages_v_blocks_card_stack_picks" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_stack_picks_parent_id_idx" ON "_pages_v_blocks_card_stack_picks" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_stack_picks_product_idx" ON "_pages_v_blocks_card_stack_picks" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_card_stack_order_idx" ON "_pages_v_blocks_card_stack" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_stack_parent_id_idx" ON "_pages_v_blocks_card_stack" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_stack_path_idx" ON "_pages_v_blocks_card_stack" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_big_type_facts_order_idx" ON "_pages_v_blocks_big_type_facts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_big_type_facts_parent_id_idx" ON "_pages_v_blocks_big_type_facts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_big_type_order_idx" ON "_pages_v_blocks_big_type" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_big_type_parent_id_idx" ON "_pages_v_blocks_big_type" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_big_type_path_idx" ON "_pages_v_blocks_big_type" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_edits_id_idx" ON "_pages_v_rels" USING btree ("edits_id");
  CREATE INDEX "_pages_v_rels_products_id_idx" ON "_pages_v_rels" USING btree ("products_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_subscribers_id_idx" ON "payload_locked_documents_rels" USING btree ("subscribers_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("sessions_id");
  CREATE INDEX "payload_locked_documents_rels_login_codes_id_idx" ON "payload_locked_documents_rels" USING btree ("login_codes_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_edits_id_idx" ON "payload_locked_documents_rels" USING btree ("edits_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings__status_idx" ON "site_settings" USING btree ("_status");
  CREATE INDEX "_site_settings_v_version_version__status_idx" ON "_site_settings_v" USING btree ("version__status");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "_site_settings_v_latest_idx" ON "_site_settings_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "subscribers" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "users_rels" CASCADE;
  DROP TABLE "sessions" CASCADE;
  DROP TABLE "login_codes" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "edits" CASCADE;
  DROP TABLE "edits_rels" CASCADE;
  DROP TABLE "products_colours" CASCADE;
  DROP TABLE "products_sizes" CASCADE;
  DROP TABLE "products_sold_out_sizes" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_rels" CASCADE;
  DROP TABLE "orders_items" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "pages_blocks_text_section" CASCADE;
  DROP TABLE "pages_blocks_hero_campaign_hotspots" CASCADE;
  DROP TABLE "pages_blocks_hero_campaign" CASCADE;
  DROP TABLE "pages_blocks_hero_slides" CASCADE;
  DROP TABLE "pages_blocks_ticker_items" CASCADE;
  DROP TABLE "pages_blocks_ticker" CASCADE;
  DROP TABLE "pages_blocks_category_tiles" CASCADE;
  DROP TABLE "pages_blocks_image_band" CASCADE;
  DROP TABLE "pages_blocks_new_in" CASCADE;
  DROP TABLE "pages_blocks_collections_feature" CASCADE;
  DROP TABLE "pages_blocks_lookbook" CASCADE;
  DROP TABLE "pages_blocks_material_facts_facts" CASCADE;
  DROP TABLE "pages_blocks_material_facts" CASCADE;
  DROP TABLE "pages_blocks_shop_by_colour_colours" CASCADE;
  DROP TABLE "pages_blocks_shop_by_colour" CASCADE;
  DROP TABLE "pages_blocks_expanding_collections" CASCADE;
  DROP TABLE "pages_blocks_category_index" CASCADE;
  DROP TABLE "pages_blocks_drop_countdown" CASCADE;
  DROP TABLE "pages_blocks_before_after_steps" CASCADE;
  DROP TABLE "pages_blocks_before_after" CASCADE;
  DROP TABLE "pages_blocks_review_ticker_reviews" CASCADE;
  DROP TABLE "pages_blocks_review_ticker" CASCADE;
  DROP TABLE "pages_blocks_card_stack_picks" CASCADE;
  DROP TABLE "pages_blocks_card_stack" CASCADE;
  DROP TABLE "pages_blocks_big_type_facts" CASCADE;
  DROP TABLE "pages_blocks_big_type" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_text_section" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_campaign_hotspots" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_campaign" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_slides" CASCADE;
  DROP TABLE "_pages_v_blocks_ticker_items" CASCADE;
  DROP TABLE "_pages_v_blocks_ticker" CASCADE;
  DROP TABLE "_pages_v_blocks_category_tiles" CASCADE;
  DROP TABLE "_pages_v_blocks_image_band" CASCADE;
  DROP TABLE "_pages_v_blocks_new_in" CASCADE;
  DROP TABLE "_pages_v_blocks_collections_feature" CASCADE;
  DROP TABLE "_pages_v_blocks_lookbook" CASCADE;
  DROP TABLE "_pages_v_blocks_material_facts_facts" CASCADE;
  DROP TABLE "_pages_v_blocks_material_facts" CASCADE;
  DROP TABLE "_pages_v_blocks_shop_by_colour_colours" CASCADE;
  DROP TABLE "_pages_v_blocks_shop_by_colour" CASCADE;
  DROP TABLE "_pages_v_blocks_expanding_collections" CASCADE;
  DROP TABLE "_pages_v_blocks_category_index" CASCADE;
  DROP TABLE "_pages_v_blocks_drop_countdown" CASCADE;
  DROP TABLE "_pages_v_blocks_before_after_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_before_after" CASCADE;
  DROP TABLE "_pages_v_blocks_review_ticker_reviews" CASCADE;
  DROP TABLE "_pages_v_blocks_review_ticker" CASCADE;
  DROP TABLE "_pages_v_blocks_card_stack_picks" CASCADE;
  DROP TABLE "_pages_v_blocks_card_stack" CASCADE;
  DROP TABLE "_pages_v_blocks_big_type_facts" CASCADE;
  DROP TABLE "_pages_v_blocks_big_type" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_products_colours_colour";
  DROP TYPE "public"."enum_products_sizes";
  DROP TYPE "public"."enum_products_sold_out_sizes";
  DROP TYPE "public"."enum_orders_items_colour";
  DROP TYPE "public"."enum_orders_items_size";
  DROP TYPE "public"."enum_orders_status";
  DROP TYPE "public"."enum_pages_blocks_hero_slides_seconds";
  DROP TYPE "public"."enum_pages_blocks_shop_by_colour_colours_colour";
  DROP TYPE "public"."enum_pages_kind";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_slides_seconds";
  DROP TYPE "public"."enum__pages_v_blocks_shop_by_colour_colours_colour";
  DROP TYPE "public"."enum__pages_v_version_kind";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_site_settings_currency";
  DROP TYPE "public"."enum_site_settings_motion";
  DROP TYPE "public"."enum_site_settings_status";
  DROP TYPE "public"."enum__site_settings_v_version_currency";
  DROP TYPE "public"."enum__site_settings_v_version_motion";
  DROP TYPE "public"."enum__site_settings_v_version_status";`)
}
