import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { openai } from "./replit_integrations/image"; // Reusing the client

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  // Protected Routes Middleware
  const protect = isAuthenticated;

  // Banks
  app.get(api.banks.list.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const banks = await storage.getBanks(userId);
    res.json(banks);
  });

  app.post(api.banks.create.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.banks.create.input.parse(req.body);
      const bank = await storage.createBank(userId, input);
      res.status(201).json(bank);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.banks.delete.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteBank(userId, parseInt(req.params.id));
    res.status(204).send();
  });

  // Customers
  app.get(api.customers.list.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const customers = await storage.getCustomers(userId);
    res.json(customers);
  });

  app.post(api.customers.create.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.customers.create.input.parse(req.body);
      const customer = await storage.createCustomer(userId, input);
      res.status(201).json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.customers.update.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const input = api.customers.update.input.parse(req.body);
    const customer = await storage.updateCustomer(userId, parseInt(req.params.id), input);
    res.json(customer);
  });

  // Invoices
  app.get(api.invoices.list.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const invoices = await storage.getInvoices(userId);
    res.json(invoices);
  });

  app.get(api.invoices.get.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const invoice = await storage.getInvoice(userId, parseInt(req.params.id));
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json(invoice);
  });

  app.post(api.invoices.create.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.invoices.create.input.parse(req.body);
      const invoice = await storage.createInvoice(userId, input);
      res.status(201).json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.invoices.updateStatus.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { status } = req.body;
    const invoice = await storage.updateInvoiceStatus(userId, parseInt(req.params.id), status);
    res.json(invoice);
  });

  // Settings
  app.get(api.settings.get.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const settings = await storage.getSettings(userId);
    res.json(settings || {});
  });

  app.post(api.settings.update.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const input = api.settings.update.input.parse(req.body);
    const settings = await storage.upsertSettings(userId, input);
    res.json(settings);
  });

  // AI Invoice Parsing
  app.post(api.ai.parseInvoice.path, protect, async (req: any, res) => {
    const { prompt } = req.body;
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { 
            role: "system", 
            content: "You are an invoice assistant. Extract structured data from the user's request. Return JSON with 'customerName' (string, optional) and 'items' (array of { description, quantity, price }). If information is missing, make a reasonable guess or leave blank."
          },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const data = JSON.parse(response.choices[0].message.content || "{}");
      res.json(data);
    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ message: "Failed to parse invoice request" });
    }
  });

  return httpServer;
}
