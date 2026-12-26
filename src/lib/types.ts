export type PlanId = "starter" | "growth";

export type FulfillmentMethod = "pickup" | "delivery";

export type Weekday =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export type DayHours = {
  enabled: boolean;
  start: string;
  end: string;
};

export type WeeklyHours = Record<Weekday, DayHours>;

export type PickupLocation = {
  id: string;
  name: string;
  address: string;
  active: boolean;
};

export type WidgetAppearance = {
  heading: string;
  pickupLabel: string;
  deliveryLabel: string;
  dateLabel: string;
  timeLabel: string;
  locationLabel: string;
  zipLabel: string;
  accentColor: string;
  required: boolean;
};

export type ShopConfig = {
  shop: string;
  shopName: string;
  timezone: string;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  locations: PickupLocation[];
  pickupDays: WeeklyHours;
  deliveryDays: WeeklyHours;
  slotLengthMinutes: 30 | 60 | 120;
  pickupLeadTimeHours: number;
  deliveryLeadTimeHours: number;
  pickupCutoff: string;
  deliveryCutoff: string;
  maxAdvanceDays: number;
  pickupBlackouts: string[];
  deliveryBlackouts: string[];
  maxOrdersPerSlot: number;
  maxDeliveriesPerSlot: number;
  allowedZips: string;
  appearance: WidgetAppearance;
  autoTagOrders: boolean;
};

export type Booking = {
  orderId: string;
  orderName: string;
  shop: string;
  method: FulfillmentMethod;
  date: string;
  time: string;
  locationId?: string;
  locationName?: string;
  zip?: string;
  customerName?: string;
  items?: string;
  cancelled: boolean;
  createdAt: string;
};

export type TimeSlot = {
  time: string;
  label: string;
  booked: number;
  capacity: number | null;
  remaining: number | null;
  full: boolean;
};

export type PlanDefinition = {
  id: PlanId;
  name: string;
  price: string;
  trialDays: number;
  monthlyOrderLimit: number | null;
  locationLimit: number | null;
  zipValidation: boolean;
  leadTimeAndCutoff: boolean;
  autoTagging: boolean;
  capacityLimits: boolean;
  multipleLocations: boolean;
};

export type SessionPayload = {
  shop: string;
  dest: string;
  sub?: string;
};
