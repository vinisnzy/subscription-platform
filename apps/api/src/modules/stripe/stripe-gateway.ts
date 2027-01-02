import type {
  CreateCheckoutSessionInput,
  CreateCheckoutSessionResult,
  CreateCustomerInput,
  CreateCustomerResult,
  CreatePortalSessionInput,
  CreatePortalSessionResult,
  HandledStripeEvent,
  SubscriptionSnapshot,
  UpdateSubscriptionInput,
  VerifiedStripeEvent,
} from "./stripe-gateway.types";

export abstract class StripeGateway {
  abstract createCustomer(data: CreateCustomerInput): Promise<CreateCustomerResult>;

  abstract createCheckoutSession(data: CreateCheckoutSessionInput): Promise<CreateCheckoutSessionResult>;

  abstract createPortalSession(data: CreatePortalSessionInput): Promise<CreatePortalSessionResult>;

  abstract retrieveSubscription(subscriptionId: string): Promise<SubscriptionSnapshot | null>;

  abstract listCustomerSubscriptions(customerId: string): Promise<SubscriptionSnapshot[]>;

  abstract updateSubscription(subscriptionId: string, data: UpdateSubscriptionInput): Promise<SubscriptionSnapshot>;

  abstract cancelSubscriptionImmediately(subscriptionId: string): Promise<SubscriptionSnapshot>;

  abstract constructEvent(rawBody: Buffer, signature: string): VerifiedStripeEvent;

  abstract parseEvent(payload: unknown): HandledStripeEvent | null;
}
