import { PlanCode, SubscriptionStatus } from "@/generated/prisma/client";

import { AccessPolicyService, SubscriptionWithPlan } from "./access-policy.service";
import { SubscriptionService } from "./subscription.service";

type Subscription = SubscriptionWithPlan;

type Overrides = Partial<Omit<Subscription, "plan">> & { planCode?: PlanCode };

const now = new Date("2026-06-15T12:00:00.000Z");
const oneMinute = 60 * 1000;
const oneMinuteAfter = new Date(now.getTime() + oneMinute);
const oneMinuteBefore = new Date(now.getTime() - oneMinute);

function makeSubscription({ planCode = PlanCode.PRO_MONTHLY, ...overrides }: Overrides = {}): Subscription {
  return {
    status: SubscriptionStatus.ACTIVE,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: oneMinuteAfter,
    graceUntil: null,
    plan: { code: planCode },
    ...overrides,
  } as Subscription;
}

describe("AccessPolicyService", () => {
  const getByUserId = jest.fn();
  const service = new AccessPolicyService({ getByUserId } as unknown as SubscriptionService);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("hasProAccess", () => {
    it.each<[string, Subscription | null, boolean]>([
      ["should deny access when there is no subscription", null, false],
      ["should grant access when TRIALING", makeSubscription({ status: SubscriptionStatus.TRIALING }), true],
      ["should grant access when ACTIVE", makeSubscription({ status: SubscriptionStatus.ACTIVE }), true],
      [
        "should grant access when ACTIVE with cancelAtPeriodEnd",
        makeSubscription({ status: SubscriptionStatus.ACTIVE, cancelAtPeriodEnd: true }),
        true,
      ],
      [
        "should grant access when PAST_DUE 1 minute before graceUntil",
        makeSubscription({ status: SubscriptionStatus.PAST_DUE, graceUntil: oneMinuteAfter }),
        true,
      ],
      [
        "should deny access when PAST_DUE exactly at graceUntil",
        makeSubscription({ status: SubscriptionStatus.PAST_DUE, graceUntil: now }),
        false,
      ],
      [
        "should deny access when PAST_DUE after graceUntil",
        makeSubscription({ status: SubscriptionStatus.PAST_DUE, graceUntil: oneMinuteBefore }),
        false,
      ],
      [
        "should deny access when PAST_DUE without graceUntil",
        makeSubscription({ status: SubscriptionStatus.PAST_DUE }),
        false,
      ],
      ["should deny access when CANCELED", makeSubscription({ status: SubscriptionStatus.CANCELED }), false],
      [
        "should grant access when CANCELED with cancelAtPeriodEnd before currentPeriodEnd",
        makeSubscription({ status: SubscriptionStatus.CANCELED, cancelAtPeriodEnd: true }),
        true,
      ],
      [
        "should deny access when CANCELED with cancelAtPeriodEnd exactly at currentPeriodEnd",
        makeSubscription({ status: SubscriptionStatus.CANCELED, cancelAtPeriodEnd: true, currentPeriodEnd: now }),
        false,
      ],
      ["should deny access when INCOMPLETE", makeSubscription({ status: SubscriptionStatus.INCOMPLETE }), false],
      [
        "should deny access when the plan is FREE, even if ACTIVE",
        makeSubscription({ planCode: PlanCode.FREE }),
        false,
      ],
    ])("%s", (_, subscription, expected) => {
      expect(service.hasProAccess(subscription as Subscription, now)).toBe(expected);
    });
  });

  describe("userIsPro", () => {
    it("should return false without fetching subscriptions when there is no userId", async () => {
      await expect(service.userIsPro()).resolves.toBe(false);
      expect(getByUserId).not.toHaveBeenCalled();
    });

    it("should return false when the user has no subscriptions", async () => {
      getByUserId.mockResolvedValue([]);

      await expect(service.userIsPro("user-id")).resolves.toBe(false);
      expect(getByUserId).toHaveBeenCalledWith("user-id");
    });

    it("should return true when any subscription grants access", async () => {
      getByUserId.mockResolvedValue([
        makeSubscription({ status: SubscriptionStatus.CANCELED }),
        makeSubscription({ status: SubscriptionStatus.ACTIVE }),
      ]);

      await expect(service.userIsPro("user-id")).resolves.toBe(true);
    });
  });
});
