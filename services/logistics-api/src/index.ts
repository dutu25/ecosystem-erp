import { Elysia, t } from 'elysia';
import { eq } from 'drizzle-orm';
import { db } from './db';
import { shipments, vehicles, drivers } from './db/schema';

const PORT = process.env.PORT || 3003;

const app = new Elysia()
  .onRequest(({ request, set }) => {
    const origin = request.headers.get('origin') || '*';
    set.headers['Access-Control-Allow-Origin'] = origin;
    set.headers['Access-Control-Allow-Credentials'] = 'true';
    set.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
    set.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';

    if (request.method === 'OPTIONS') {
      set.status = 204;
      return '';
    }
  })
  .get('/health', () => ({ status: 'ok', service: 'logistics-api' }))
  
  // Shipments endpoints
  .get('/shipments', async () => {
    const allShipments = await db.select().from(shipments);
    return { shipments: allShipments };
  })
  .post(
    '/shipments',
    async ({ body, set }) => {
      const { origin, destination, recipientName, weightKg } = body;
      const trackingNumber = `TRK-${Math.floor(100000 + Math.random() * 900000)}`;

      const [newShipment] = await db
        .insert(shipments)
        .values({
          trackingNumber,
          origin,
          destination,
          recipientName,
          weightKg: weightKg ? String(weightKg) : null,
          status: 'PENDING',
        })
        .returning();

      set.status = 201;
      return { message: 'Shipment created successfully', shipment: newShipment };
    },
    {
      body: t.Object({
        origin: t.String(),
        destination: t.String(),
        recipientName: t.String(),
        weightKg: t.Optional(t.Number()),
      }),
    }
  )
  .get('/shipments/:id', async ({ params: { id }, set }) => {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
    if (!shipment) {
      set.status = 404;
      return { error: 'Shipment not found' };
    }
    return { shipment };
  })
  .patch(
    '/shipments/:id/status',
    async ({ params: { id }, body, set }) => {
      const { status } = body;
      const [updated] = await db
        .update(shipments)
        .set({ status, updatedAt: new Date() })
        .where(eq(shipments.id, id))
        .returning();

      if (!updated) {
        set.status = 404;
        return { error: 'Shipment not found' };
      }
      return { message: 'Shipment status updated', shipment: updated };
    },
    {
      body: t.Object({
        status: t.Union([
          t.Literal('PENDING'),
          t.Literal('IN_TRANSIT'),
          t.Literal('DELIVERED'),
          t.Literal('CANCELLED'),
        ]),
      }),
    }
  )

  // Vehicles endpoints
  .get('/vehicles', async () => {
    const allVehicles = await db.select().from(vehicles);
    return { vehicles: allVehicles };
  })
  .post(
    '/vehicles',
    async ({ body, set }) => {
      const { plateNumber, type } = body;
      const [newVehicle] = await db
        .insert(vehicles)
        .values({ plateNumber, type, status: 'AVAILABLE' })
        .returning();
      set.status = 201;
      return { message: 'Vehicle added', vehicle: newVehicle };
    },
    {
      body: t.Object({
        plateNumber: t.String(),
        type: t.String(),
      }),
    }
  )

  // Drivers endpoints
  .get('/drivers', async () => {
    const allDrivers = await db.select().from(drivers);
    return { drivers: allDrivers };
  })
  .post(
    '/drivers',
    async ({ body, set }) => {
      const { name, phone } = body;
      const [newDriver] = await db
        .insert(drivers)
        .values({ name, phone, status: 'ACTIVE' })
        .returning();
      set.status = 201;
      return { message: 'Driver added', driver: newDriver };
    },
    {
      body: t.Object({
        name: t.String(),
        phone: t.String(),
      }),
    }
  );

app.listen(Number(PORT), () => {
  console.log(`Logistics API running at http://localhost:${PORT}`);
});

export type App = typeof app;
