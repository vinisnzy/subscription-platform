export class RequiredPlanError extends Error {
  code: string = "PLAN_REQUIRED";
  requiredPlan: string;
  constructor(message: string = "You do not have permission to perform this action", requiredPlan: string = "pro") {
    super(message);
    this.requiredPlan = requiredPlan;
  }
}
