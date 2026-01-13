CREATE TYPE "public"."account_type" AS ENUM('CASH', 'STOCK', 'ALIPAY', 'WECHAT', 'LIABILITY', 'BANK');--> statement-breakpoint
CREATE TYPE "public"."asset_type" AS ENUM('STOCK', 'FUND', 'BOND');--> statement-breakpoint
CREATE TYPE "public"."group_type" AS ENUM('FUND', 'FINANCIAL', 'CASH', 'GOLD');--> statement-breakpoint
CREATE TYPE "public"."trans_type" AS ENUM('EXPENSE', 'INCOME', 'TRANSFER', 'BUY', 'SELL');--> statement-breakpoint
CREATE TABLE "account_groups" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"account_id" integer NOT NULL,
	"group_type" "group_type" NOT NULL,
	"balance" numeric(18, 4) DEFAULT '0',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "account_type" NOT NULL,
	"balance" numeric(18, 4) DEFAULT '0' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "asset_symbols" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "asset_type" NOT NULL,
	"current_price" numeric(18, 4),
	"last_updated_at" timestamp,
	"suggestion" text,
	"sector" text,
	"status_tag" text
);
--> statement-breakpoint
CREATE TABLE "daily_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"total_asset" numeric(18, 2),
	"net_worth" numeric(18, 2),
	"day_pnl" numeric(18, 2),
	"day_return_rate" numeric(10, 4),
	CONSTRAINT "daily_snapshots_date_unique" UNIQUE("date")
);
--> statement-breakpoint
CREATE TABLE "holdings" (
	"id" serial PRIMARY KEY NOT NULL,
	"account_id" integer NOT NULL,
	"group_id" integer,
	"asset_code" text NOT NULL,
	"total_shares" numeric(18, 6) NOT NULL,
	"avg_cost" numeric(18, 4),
	"current_value" numeric(18, 4)
);
--> statement-breakpoint
CREATE TABLE "strategy_configs" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset_class" text NOT NULL,
	"target_ratio" numeric(5, 2) NOT NULL,
	"tolerance" numeric(5, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"trans_time" timestamp NOT NULL,
	"type" "trans_type" NOT NULL,
	"source_account_id" integer,
	"target_account_id" integer,
	"amount" numeric(18, 4) NOT NULL,
	"asset_code" text,
	"shares" numeric(18, 6),
	"price" numeric(18, 4),
	"fee" numeric(18, 4) DEFAULT '0',
	"remark" text
);
--> statement-breakpoint
ALTER TABLE "account_groups" ADD CONSTRAINT "account_groups_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holdings" ADD CONSTRAINT "holdings_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holdings" ADD CONSTRAINT "holdings_group_id_account_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."account_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holdings" ADD CONSTRAINT "holdings_asset_code_asset_symbols_code_fk" FOREIGN KEY ("asset_code") REFERENCES "public"."asset_symbols"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_source_account_id_accounts_id_fk" FOREIGN KEY ("source_account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_target_account_id_accounts_id_fk" FOREIGN KEY ("target_account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_asset_code_asset_symbols_code_fk" FOREIGN KEY ("asset_code") REFERENCES "public"."asset_symbols"("code") ON DELETE no action ON UPDATE no action;