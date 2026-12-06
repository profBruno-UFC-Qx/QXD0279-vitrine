import type { MigrationInterface, QueryRunner } from 'typeorm'

export class InitialSchema1760000000000 implements MigrationInterface {
  name = 'InitialSchema1760000000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "users" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar(120) NOT NULL, "email" varchar(180) NOT NULL, "password_hash" varchar NOT NULL, "role" varchar CHECK("role" IN ('CLIENTE','VENDEDOR','ADMINISTRADOR')) NOT NULL DEFAULT ('CLIENTE'), "status" varchar CHECK("status" IN ('ATIVO','BLOQUEADO')) NOT NULL DEFAULT ('ATIVO'), "created_at" datetime NOT NULL DEFAULT (datetime('now')), "updated_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_users_email" UNIQUE ("email"))`)
    await queryRunner.query(`CREATE TABLE "categories" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar(80) NOT NULL, "description" varchar(500) NOT NULL DEFAULT (''), "active" boolean NOT NULL DEFAULT (1), "created_at" datetime NOT NULL DEFAULT (datetime('now')), "updated_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_categories_name" UNIQUE ("name"))`)
    await queryRunner.query(`CREATE TABLE "products" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "name" varchar(160) NOT NULL, "description" varchar(1000) NOT NULL, "price" real NOT NULL, "stock" integer NOT NULL DEFAULT (0), "minimum_stock" integer NOT NULL DEFAULT (1), "image" varchar, "size" varchar(30) NOT NULL DEFAULT ('Único'), "color" varchar(50) NOT NULL DEFAULT ('Não informada'), "condition" varchar(60) NOT NULL DEFAULT ('Bom estado'), "composition" varchar(120) NOT NULL DEFAULT ('Não informada'), "status" varchar CHECK("status" IN ('ATIVO','PAUSADO')) NOT NULL DEFAULT ('ATIVO'), "category_id" integer NOT NULL, "seller_id" integer NOT NULL, "created_at" datetime NOT NULL DEFAULT (datetime('now')), "updated_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "FK_product_category" FOREIGN KEY ("category_id") REFERENCES "categories" ("id") ON DELETE RESTRICT, CONSTRAINT "FK_product_seller" FOREIGN KEY ("seller_id") REFERENCES "users" ("id") ON DELETE RESTRICT)`)
    await queryRunner.query(`CREATE INDEX "IDX_products_name" ON "products" ("name")`)
    await queryRunner.query(`CREATE TABLE "orders" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "status" varchar CHECK("status" IN ('NOVO','PAGO','EM_PREPARACAO','ENVIADO','ENTREGUE','CANCELADO')) NOT NULL DEFAULT ('NOVO'), "payment_method" varchar(80) NOT NULL, "shipping" real NOT NULL DEFAULT (0), "discount" real NOT NULL DEFAULT (0), "total_amount" real NOT NULL, "address" varchar(500) NOT NULL, "tracking_code" varchar(100), "customer_id" integer NOT NULL, "created_at" datetime NOT NULL DEFAULT (datetime('now')), "updated_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "FK_order_customer" FOREIGN KEY ("customer_id") REFERENCES "users" ("id") ON DELETE RESTRICT)`)
    await queryRunner.query(`CREATE TABLE "order_items" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "quantity" integer NOT NULL, "unit_price" real NOT NULL, "order_id" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "FK_item_order" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE CASCADE, CONSTRAINT "FK_item_product" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE RESTRICT)`)
    await queryRunner.query(`CREATE TABLE "carts" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "user_id" integer NOT NULL, "created_at" datetime NOT NULL DEFAULT (datetime('now')), "updated_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_carts_user" UNIQUE ("user_id"), CONSTRAINT "FK_cart_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE)`)
    await queryRunner.query(`CREATE TABLE "cart_items" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "quantity" integer NOT NULL DEFAULT (1), "cart_id" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "UQ_cart_product" UNIQUE ("cart_id", "product_id"), CONSTRAINT "FK_cart_item_cart" FOREIGN KEY ("cart_id") REFERENCES "carts" ("id") ON DELETE CASCADE, CONSTRAINT "FK_cart_item_product" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE CASCADE)`)
    await queryRunner.query(`CREATE TABLE "revoked_tokens" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "jti" varchar(64) NOT NULL, "expires_at" datetime NOT NULL, "created_at" datetime NOT NULL DEFAULT (datetime('now')), CONSTRAINT "UQ_revoked_jti" UNIQUE ("jti"))`)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "revoked_tokens"')
    await queryRunner.query('DROP TABLE "cart_items"')
    await queryRunner.query('DROP TABLE "carts"')
    await queryRunner.query('DROP TABLE "order_items"')
    await queryRunner.query('DROP TABLE "orders"')
    await queryRunner.query('DROP INDEX "IDX_products_name"')
    await queryRunner.query('DROP TABLE "products"')
    await queryRunner.query('DROP TABLE "categories"')
    await queryRunner.query('DROP TABLE "users"')
  }
}
