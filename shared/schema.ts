import { pgTable, text, serial, integer, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export auth and chat models
export * from "./models/auth";
export * from "./models/chat";

// Banks
export const banks = pgTable("banks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  bankName: text("bank_name").notNull(),
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number").notNull(),
  currency: text("currency").notNull().default("USD"),
  isDefault: boolean("is_default").default(false),
});

// Customers
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
});

// Invoices
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  customerId: integer("customer_id").notNull(),
  bankId: integer("bank_id"),
  invoiceNumber: text("invoice_number").notNull(),
  date: timestamp("date").notNull(),
  dueDate: timestamp("due_date").notNull(),
  currency: text("currency").notNull(),
  vatRate: numeric("vat_rate").default("0"),
  subtotal: numeric("subtotal").notNull(),
  taxTotal: numeric("tax_total").notNull(),
  total: numeric("total").notNull(),
  status: text("status").notNull().default("draft"), // draft, sent, paid
  notes: text("notes"),
});

// Invoice Items
export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id").notNull(),
  description: text("description").notNull(),
  quantity: numeric("quantity").notNull(),
  price: numeric("price").notNull(),
});

// Settings
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  defaultCurrency: text("default_currency").default("USD"),
  defaultVatRate: numeric("default_vat_rate").default("0"),
  logoUrl: text("logo_url"),
});

// Relations
export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  customer: one(customers, {
    fields: [invoices.customerId],
    references: [customers.id],
  }),
  bank: one(banks, {
    fields: [invoices.bankId],
    references: [banks.id],
  }),
  items: many(invoiceItems),
}));

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  invoices: many(invoices),
}));

// Schemas & Types
export const insertBankSchema = createInsertSchema(banks).omit({ id: true, userId: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, userId: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, userId: true });
export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({ id: true, invoiceId: true }); // invoiceId is handled by backend
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true, userId: true });

export type Bank = typeof banks.$inferSelect;
export type InsertBank = z.infer<typeof insertBankSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

// API Types
export type CreateInvoiceRequest = InsertInvoice & {
  items: InsertInvoiceItem[];
};

export type InvoiceWithDetails = Invoice & {
  customer: Customer;
  bank: Bank | null;
  items: InvoiceItem[];
};
