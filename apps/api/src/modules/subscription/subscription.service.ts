import { Injectable } from "@nestjs/common";

import { SubscriptionRepository } from "./subscription.repository";

@Injectable()
export class SubscriptionService {
  constructor(private repository: SubscriptionRepository) {}

  async getByUserId(userId: string) {
    return await this.repository.getByUserId(userId);
  }
}
