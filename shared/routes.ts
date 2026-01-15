import { z } from 'zod';
import { 
  insertBankSchema, 
  insertCustomerSchema, 
  insertInvoiceSchema, 
  insertInvoiceItemSchema,
  insertSettingsSchema,
  banks,
  customers,
  invoices,
  settings
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// Custom schema for creating invoice with items
const createInvoiceRequestSchema = insertInvoiceSchema.extend({
  items: z.array(insertInvoiceItemSchema)
});

export const api = {
  banks: {
    list: {
      method: 'GET' as const,
      path: '/api/banks',
      responses: {
        200: z.array(z.custom<typeof banks.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/banks',
      input: insertBankSchema,
      responses: {
        201: z.custom<typeof banks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/banks/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  customers: {
    list: {
      method: 'GET' as const,
      path: '/api/customers',
      responses: {
        200: z.array(z.custom<typeof customers.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/customers',
      input: insertCustomerSchema,
      responses: {
        201: z.custom<typeof customers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/customers/:id',
      input: insertCustomerSchema.partial(),
      responses: {
        200: z.custom<typeof customers.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  invoices: {
    list: {
      method: 'GET' as const,
      path: '/api/invoices',
      responses: {
        200: z.array(z.custom<any>()), // InvoiceWithDetails
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/invoices/:id',
      responses: {
        200: z.custom<any>(), // InvoiceWithDetails
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/invoices',
      input: createInvoiceRequestSchema,
      responses: {
        201: z.custom<any>(), // InvoiceWithDetails
        400: errorSchemas.validation,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/invoices/:id/status',
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof invoices.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings',
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/settings',
      input: insertSettingsSchema,
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    }
  },
  ai: {
    parseInvoice: {
      method: 'POST' as const,
      path: '/api/ai/parse-invoice',
      input: z.object({ prompt: z.string() }),
      responses: {
        200: z.object({
          customerName: z.string().optional(),
          items: z.array(z.object({
            description: z.string(),
            quantity: z.number(),
            price: z.number(),
          })),
        }),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
