import Groq from 'groq-sdk';
import { Trip, Vehicle } from '../types';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatResponse {
  type: 'text' | 'action';
  message: string;
  action?: {
    type: 'create_vehicle' | 'create_trip';
    data: Record<string, unknown>;
  };
}

export interface RouteEstimate {
  estimatedHours: number;
  range: string;
  notes: string;
}

const MODEL = 'llama-3.3-70b-versatile';

function getGroq(): Groq {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY is not set in environment variables.');
  return new Groq({ apiKey: key });
}

export async function generateFleetSummary(vehicles: Vehicle[], trips: Trip[]): Promise<string> {
  const groq = getGroq();

  const stats = {
    total: vehicles.length,
    available: vehicles.filter((v) => v.status === 'Available').length,
    inService: vehicles.filter((v) => v.status === 'In Service').length,
    underMaintenance: vehicles.filter((v) => v.status === 'Under Maintenance').length,
    activeTrips: trips.filter((t) => t.status === 'In Progress').length,
    plannedTrips: trips.filter((t) => t.status === 'Planned').length,
  };

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are a concise fleet management analyst. Give practical, data-driven insights.',
      },
      {
        role: 'user',
        content: `Analyze this fleet and provide a concise summary (under 300 words).

Stats: ${JSON.stringify(stats)}
Vehicles: ${JSON.stringify(vehicles.map((v) => ({ name: v.name, type: v.vehicleType, status: v.status, driver: v.assignedDriver })))}
Recent trips: ${JSON.stringify(trips.slice(0, 10).map((t) => ({ route: `${t.originCity}→${t.destinationCity}`, vehicle: t.vehicleName, status: t.status })))}

Structure your response with these bold headers:
**Fleet Health Overview**
**Active Concerns**
**Recommendations**`,
      },
    ],
  });

  return completion.choices[0]?.message?.content ?? 'Unable to generate summary.';
}

export async function chat(
  messages: ChatMessage[],
  vehicles: Vehicle[],
  trips: Trip[],
): Promise<ChatResponse> {
  const groq = getGroq();

  const fleetJson = JSON.stringify({
    vehicles: vehicles.map((v) => ({
      id: v.id,
      name: v.name,
      reg: v.registrationNumber,
      type: v.vehicleType,
      driver: v.assignedDriver,
      status: v.status,
    })),
    trips: trips.slice(0, 20).map((t) => ({
      id: t.id,
      vehicle: t.vehicleName,
      origin: t.originCity,
      destination: t.destinationCity,
      driver: t.driverName,
      status: t.status,
      scheduled: t.scheduledAt,
    })),
  });

  const systemPrompt = `You are FleetBot, an AI assistant for a fleet management system.

Current fleet data:
${fleetJson}

Valid vehicleTypes: Truck, Van, Car, Bus, Motorcycle
Valid vehicleStatuses: Available, In Service, Under Maintenance
Valid tripStatuses: Planned, In Progress, Completed, Cancelled
Current datetime: ${new Date().toISOString()}

ALWAYS respond with ONLY valid JSON. No markdown, no explanation outside the JSON.

Response formats:
- Text answer: {"type":"text","message":"your answer here"}
- Create vehicle: {"type":"action","action":"create_vehicle","data":{"name":"...","registrationNumber":"...","vehicleType":"Truck","assignedDriver":null,"status":"Available"},"message":"Creating the vehicle now!"}
- Create trip: {"type":"action","action":"create_trip","data":{"vehicleId":"exact_id","driverName":"...","originCity":"...","destinationCity":"...","distanceKm":null,"scheduledAt":"${new Date().toISOString().slice(0, 16)}","status":"Planned"},"message":"Scheduling the trip now!"}

For vehicle creation: registrationNumber must be unique and realistic.
For trip creation: vehicleId must exactly match one from the fleet data above.`;

  const groqMessages: Groq.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.text,
    })),
  ];

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: groqMessages,
    response_format: { type: 'json_object' },
  });

  const raw = completion.choices[0]?.message?.content ?? '{"type":"text","message":"No response."}';

  try {
    return JSON.parse(raw) as ChatResponse;
  } catch {
    return { type: 'text', message: raw };
  }
}

export async function estimateRouteTime(
  origin: string,
  destination: string,
  vehicleType: string,
  distanceKm?: number | null,
): Promise<RouteEstimate> {
  const groq = getGroq();

  const distanceCtx = distanceKm ? ` Distance: approximately ${distanceKm} km.` : '';

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are a Pakistan logistics expert. Respond ONLY with valid JSON.',
      },
      {
        role: 'user',
        content: `Estimate realistic travel time from ${origin} to ${destination} in Pakistan by ${vehicleType}.${distanceCtx} Consider road conditions, traffic, and rest stops. Respond with JSON only: {"estimatedHours":8.5,"range":"7-10 hours","notes":"Via M-2 Motorway; expect traffic near Lahore"}`,
      },
    ],
    response_format: { type: 'json_object' },
  });

  try {
    return JSON.parse(
      completion.choices[0]?.message?.content ?? '{}',
    ) as RouteEstimate;
  } catch {
    return { estimatedHours: 0, range: 'Unknown', notes: 'Could not estimate at this time.' };
  }
}
