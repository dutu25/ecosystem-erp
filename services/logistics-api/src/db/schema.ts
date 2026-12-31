import { pgTable, text, timestamp, uuid, decimal, integer } from 'drizzle-orm/pg-core';

export const shipments = pgTable('shipments', {
  id: uuid('id').primaryKey().defaultRandom(),
  trackingNumber: text('tracking_number').notNull().unique(),
  origin: text('origin').notNull(),
  destination: text('destination').notNull(),
  recipientName: text('recipient_name').notNull(),
  status: text('status').notNull().default('PENDING'), // PENDING, IN_TRANSIT, DELIVERED, CANCELLED
  weightKg: decimal('weight_kg', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const vehicles = pgTable('vehicles', {
  id: uuid('id').primaryKey().defaultRandom(),
  plateNumber: text('plate_number').notNull().unique(),
  type: text('type').notNull(), // TRUCK, VAN, MOTORBIKE
  status: text('status').notNull().default('AVAILABLE'), // AVAILABLE, ON_TRIP, MAINTENANCE
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const drivers = pgTable('drivers', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  status: text('status').notNull().default('ACTIVE'), // ACTIVE, ON_TRIP, OFFLINE
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Shipment = typeof shipments.$inferSelect;
export type NewShipment = typeof shipments.$inferInsert;
export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type Driver = typeof drivers.$inferSelect;
export type NewDriver = typeof drivers.$inferInsert;
