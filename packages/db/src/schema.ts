import { sql } from "drizzle-orm"
import { boolean, check, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

import type { Person } from "@workspace/drill/profile"

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  invite: text("invite").unique(),
  people: jsonb("people").$type<Person[]>().notNull(),
  langs: text("langs").array().notNull().default(sql`'{en}'`),
  slow: boolean("slow").notNull().default(false),
  area: text("area"),
  city: text("city"),
  scripts: text("scripts").array().notNull().default(sql`'{kyc,power,arrest,family}'`),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const drills = pgTable(
  "drills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    script: text("script").notNull(),
    scenario: text("scenario").notNull(),
    lang: text("lang").notNull(),
    result: text("result").notNull(),
    passReason: text("pass_reason"),
    refusals: integer("refusals").notNull().default(0),
    callerTurns: integer("caller_turns").notNull().default(0),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("drills_profile_at").on(table.profileId, table.at.desc()),
    check("drills_result", sql`${table.result} in ('pass', 'stop', 'partial', 'incomplete')`),
  ],
)
