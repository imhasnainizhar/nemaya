import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_stock_colour" AS ENUM('bark', 'sand', 'linen', 'moss', 'clay', 'stone', 'sage', 'ochre');
  CREATE TYPE "public"."enum_products_stock_size" AS ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size');
  CREATE TABLE "products_stock" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"colour" "enum_products_stock_colour" NOT NULL,
  	"size" "enum_products_stock_size" NOT NULL,
  	"quantity" numeric DEFAULT 0 NOT NULL
  );
  
  ALTER TABLE "orders" ADD COLUMN "currency" varchar DEFAULT 'USD' NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "stripe_session_id" varchar;
  ALTER TABLE "orders" ADD COLUMN "payment_intent" varchar;
  ALTER TABLE "orders" ADD COLUMN "stock_short" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "ships_to" varchar DEFAULT 'US, CA, GB, AU';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_ships_to" varchar DEFAULT 'US, CA, GB, AU';
  ALTER TABLE "products_stock" ADD CONSTRAINT "products_stock_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_stock_order_idx" ON "products_stock" USING btree ("_order");
  CREATE INDEX "products_stock_parent_id_idx" ON "products_stock" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "orders_stripe_session_id_idx" ON "orders" USING btree ("stripe_session_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_stock" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_stock" CASCADE;
  DROP INDEX "orders_stripe_session_id_idx";
  ALTER TABLE "orders" DROP COLUMN "currency";
  ALTER TABLE "orders" DROP COLUMN "stripe_session_id";
  ALTER TABLE "orders" DROP COLUMN "payment_intent";
  ALTER TABLE "orders" DROP COLUMN "stock_short";
  ALTER TABLE "site_settings" DROP COLUMN "ships_to";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_ships_to";
  DROP TYPE "public"."enum_products_stock_colour";
  DROP TYPE "public"."enum_products_stock_size";`)
}
