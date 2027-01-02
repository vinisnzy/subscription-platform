import type { Prisma } from "@/generated/prisma/client";

export type StripeSubscriptionStatus =
  "incomplete" | "incomplete_expired" | "trialing" | "active" | "past_due" | "canceled" | "unpaid" | "paused";

export type StripeInvoiceStatus = "draft" | "open" | "paid" | "uncollectible" | "void";

export interface CreateCustomerInput {
  userId: string;
  name: string;
  email: string;
}

export interface CreateCustomerResult {
  id: string;
}

export interface CreateCheckoutSessionInput {
  userId: string;
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  trialDays?: number;
}

export interface CreateCheckoutSessionResult {
  id: string;
  url: string;
}

export interface CreatePortalSessionInput {
  customerId: string;
  returnUrl: string;
}

export interface CreatePortalSessionResult {
  url: string;
}

export interface UpdateSubscriptionInput {
  cancelAtPeriodEnd?: boolean;
  priceId?: string;
}

export interface SubscriptionSnapshot {
  id: string;
  customerId: string;
  userId: string | null;
  status: StripeSubscriptionStatus;
  priceId: string;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  cancelAt: Date | null;
  canceledAt: Date | null;
  endedAt: Date | null;
  trialStart: Date | null;
  trialEnd: Date | null;
  latestInvoiceId: string | null;
  createdAt: Date;
}

export interface InvoiceSnapshot {
  id: string;
  customerId: string | null;
  subscriptionId: string | null;
  status: StripeInvoiceStatus;
  amountCents: number;
  currency: string;
  paidAt: Date | null;
  hostedInvoiceUrl: string | null;
  createdAt: Date;
}

export interface CheckoutSessionSnapshot {
  id: string;
  userId: string | null;
  customerId: string | null;
  subscriptionId: string | null;
}

export interface VerifiedStripeEvent {
  id: string;
  type: string;
  createdAt: Date;
  payload: Prisma.InputJsonObject;
}

interface StripeEventDataMap {
  "checkout.session.completed": CheckoutSessionSnapshot;
  "customer.subscription.created": SubscriptionSnapshot;
  "customer.subscription.updated": SubscriptionSnapshot;
  "customer.subscription.deleted": SubscriptionSnapshot;
  "invoice.paid": InvoiceSnapshot;
  "invoice.payment_failed": InvoiceSnapshot;
}

export type HandledStripeEventType = keyof StripeEventDataMap;

export type HandledStripeEvent = {
  [T in HandledStripeEventType]: { id: string; type: T; createdAt: Date; data: StripeEventDataMap[T] };
}[HandledStripeEventType];
