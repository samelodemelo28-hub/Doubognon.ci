import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('c'),
  nom: text('nom').notNull().default(''),
  tel: text('tel').notNull().default(''),
  q: text('q').notNull().default(''),
  idType: text('id_type'),
  idNumber: text('id_number'),
  hasIdPhoto: boolean('has_id_photo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const providers = pgTable('providers', {
  id: serial('id').primaryKey(),
  ownerUserId: integer('owner_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  nom: text('nom').notNull(),
  metier: text('metier').notNull(),
  quartier: text('quartier').notNull(),
  tel: text('tel').notNull(),
  wa: text('wa'),
  bio: text('bio').notNull().default(''),
  services: text('services').notNull().default(''),
  distanceM: integer('distance_m').notNull().default(300),
  yearsExp: integer('years_exp').notNull().default(0),
  prix: integer('prix').notNull().default(0),
  idType: text('id_type'),
  hasIdPhoto: boolean('has_id_photo').notNull().default(false),
  hasCv: boolean('has_cv').notNull().default(false),
  imgUrl: text('img_url'),
  coverImgUrl: text('cover_img_url'),
  posterImgUrl: text('poster_img_url'),
  subscriptionActive: boolean('subscription_active').notNull().default(false),
  subscriptionMethod: text('subscription_method'),
  subscriptionRef: text('subscription_ref'),
  lastSeenAt: timestamp('last_seen_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  clientUserId: integer('client_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  providerId: integer('provider_id').notNull(),
  status: integer('status').notNull().default(0),
  clientName: text('client_name').notNull(),
  note: integer('note'),
  comment: text('comment'),
  proofPlace: text('proof_place'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  threadProviderId: integer('thread_provider_id').notNull(),
  clientUserId: integer('client_user_id').references(() => users.id, { onDelete: 'set null' }),
  senderUserId: integer('sender_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  senderRole: text('sender_role').notNull(),
  senderName: text('sender_name').notNull(),
  senderAvatar: text('sender_avatar'),
  kind: text('kind').notNull().default('text'),
  body: text('body').notNull(),
  fileName: text('file_name'),
  fileMime: text('file_mime'),
  fileSize: integer('file_size'),
  durationSec: integer('duration_sec'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userStates = pgTable('user_states', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  stateJson: jsonb('state_json').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  providerProfile: one(providers, {
    fields: [users.id],
    references: [providers.ownerUserId],
  }),
  orders: many(orders),
  messages: many(messages),
  savedState: one(userStates, {
    fields: [users.id],
    references: [userStates.userId],
  }),
}));

export const providersRelations = relations(providers, ({ one }) => ({
  owner: one(users, {
    fields: [providers.ownerUserId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  client: one(users, {
    fields: [orders.clientUserId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderUserId],
    references: [users.id],
  }),
}));
