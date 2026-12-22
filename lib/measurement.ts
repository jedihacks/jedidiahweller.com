export const metricEvents = [
  "page_view",
  "calculator_edit",
  "scenario_share",
  "calculator_export",
  "contact_click",
  "cto_form_start",
  "inquiry_received",
  "fractional_cto_lead",
  "speaker_kit_download",
] as const;
export const metricPaths = [
  "/",
  "/about/",
  "/fractional-cto/",
  "/fractional-cto/engagements/",
  "/fractional-cto/first-month/",
  "/fractional-cto/experience/",
  "/fractional-cto/inquiry/",
  "/ai-automation/",
  "/product-strategy/",
  "/technical-due-diligence/",
  "/work/",
  "/work/king-arthur/",
  "/work/schedulicity/",
  "/work/panorama/",
  "/work/medical-mutual/",
  "/ventures/openforge/",
  "/ventures/startup-wars/",
  "/blog/automating-workflows-across-three-companies/",
  "/blog/qa-and-marketers-shipping-code/",
  "/blog/summon-worlds-ai-costs/",
  "/blog/acquiring-an-ai-company/",
  "/blog/when-to-hire-a-fractional-cto/",
  "/blog/hiring-developers/",
  "/blog/evaluating-a-software-company/",
  "/blog/why-i-built-startup-wars/",
  "/speaking/",
  "/contact/",
  "/ventures/",
  "/ventures/summon-worlds/",
  "/privacy/",
  "/blog/",
  "/blog/ai-llm-cost-comparison/",
  "/blog/reduce-llm-inference-costs/",
  "/blog/cost-per-successful-ai-task/",
  "/blog/local-llm-benchmark-method/",
  "/measurement/",
];
export function validMetric(
  value: unknown,
): value is { event: (typeof metricEvents)[number]; path: string } {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    metricEvents.some((e) => e === v.event) &&
    typeof v.path === "string" &&
    metricPaths.includes(v.path) &&
    Object.keys(v).every((k) => ["event", "path"].includes(k))
  );
}
