import { db } from "./db";
import { 
  banks, customers, invoices, invoiceItems, settings,
  type InsertBank, type Bank,
  type InsertCustomer, type Customer,
  type InsertInvoice, type Invoice,
  type InsertInvoiceItem, type InvoiceItem,
  type InsertSettings, type Settings,
  type InvoiceWithDetails,
  type CreateInvoiceRequest
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Banks
  getBanks(userId: string): Promise<Bank[]>;
  createBank(userId: string, bank: InsertBank): Promise<Bank>;
  deleteBank(userId: string, id: number): Promise<void>;

  // Customers
  getCustomers(userId: string): Promise<Customer[]>;
  getCustomer(userId: string, id: number): Promise<Customer | undefined>;
  createCustomer(userId: string, customer: InsertCustomer): Promise<Customer>;
  updateCustomer(userId: string, id: number, customer: Partial<InsertCustomer>): Promise<Customer>;

  // Invoices
  getInvoices(userId: string): Promise<InvoiceWithDetails[]>;
  getInvoice(userId: string, id: number): Promise<InvoiceWithDetails | undefined>;
  createInvoice(userId: string, invoice: CreateInvoiceRequest): Promise<InvoiceWithDetails>;
  updateInvoiceStatus(userId: string, id: number, status: string): Promise<Invoice>;

  // Settings
  getSettings(userId: string): Promise<Settings | undefined>;
  upsertSettings(userId: string, settings: InsertSettings): Promise<Settings>;
}

export class DatabaseStorage implements IStorage {
  // Banks
  async getBanks(userId: string): Promise<Bank[]> {
    return db.select().from(banks).where(eq(banks.userId, userId));
  }

  async createBank(userId: string, bank: InsertBank): Promise<Bank> {
    const [newBank] = await db.insert(banks).values({ ...bank, userId }).returning();
    return newBank;
  }

  async deleteBank(userId: string, id: number): Promise<void> {
    await db.delete(banks).where(eq(banks.id, id)); // Add userId check ideally
  }

  // Customers
  async getCustomers(userId: string): Promise<Customer[]> {
    return db.select().from(customers).where(eq(customers.userId, userId));
  }

  async getCustomer(userId: string, id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(userId: string, customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values({ ...customer, userId }).returning();
    return newCustomer;
  }

  async updateCustomer(userId: string, id: number, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updated] = await db
      .update(customers)
      .set(customer)
      .where(eq(customers.id, id))
      .returning();
    return updated;
  }

  // Invoices
  async getInvoices(userId: string): Promise<InvoiceWithDetails[]> {
    const rows = await db.query.invoices.findMany({
      where: eq(invoices.userId, userId),
      with: {
        customer: true,
        bank: true,
        items: true,
      },
      orderBy: [desc(invoices.date)],
    });
    return rows;
  }

  async getInvoice(userId: string, id: number): Promise<InvoiceWithDetails | undefined> {
    const invoice = await db.query.invoices.findFirst({
      where: eq(invoices.id, id),
      with: {
        customer: true,
        bank: true,
        items: true,
      },
    });
    return invoice;
  }

  async createInvoice(userId: string, req: CreateInvoiceRequest): Promise<InvoiceWithDetails> {
    // Transaction to ensure atomicity
    return await db.transaction(async (tx) => {
      const { items, ...invoiceData } = req;
      
      const [invoice] = await tx
        .insert(invoices)
        .values({ ...invoiceData, userId })
        .returning();

      if (items.length > 0) {
        await tx.insert(invoiceItems).values(
          items.map(item => ({ ...item, invoiceId: invoice.id }))
        );
      }

      // Re-fetch full details
      const fullInvoice = await tx.query.invoices.findFirst({
        where: eq(invoices.id, invoice.id),
        with: {
          customer: true,
          bank: true,
          items: true,
        },
      });

      if (!fullInvoice) throw new Error("Failed to create invoice");
      return fullInvoice;
    });
  }

  async updateInvoiceStatus(userId: string, id: number, status: string): Promise<Invoice> {
    const [updated] = await db
      .update(invoices)
      .set({ status })
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  // Settings
  async getSettings(userId: string): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.userId, userId));
    return setting;
  }

  async upsertSettings(userId: string, newSettings: InsertSettings): Promise<Settings> {
    const [setting] = await db
      .insert(settings)
      .values({ ...newSettings, userId })
      .onConflictDoUpdate({
        target: settings.userId,
        set: newSettings,
      })
      .returning();
    return setting;
  }
}

export const storage = new DatabaseStorage();
