import { SpecialistPage } from "@/components/site/services";
import { pageMetadata } from "@/lib/seo";
const description =
  "I help buyers, investors and founders understand the software, team and ongoing costs behind a potential acquisition.";
export const metadata = pageMetadata(
  "Technical Due Diligence Consultant | Jedidiah Weller",
  description,
  "/technical-due-diligence/",
);
export default function Diligence() {
  return (
    <SpecialistPage
      index={3}
      title="What will it take to run the software you’re buying?"
      description={description}
      deliverable="A written assessment of risks, open questions and likely work after the deal. I separate evidence I’ve seen from the assumptions that still need testing."
      steps={[
        [
          "Review the product",
          "We follow one valuable feature from the customer’s screen through the code, data stores, third-party services and deployment process.",
        ],
        [
          "Meet the engineers",
          "I ask the people responsible for releases and incidents to walk me through a recent change. We identify knowledge concentrated in one person or vendor.",
        ],
        [
          "Trace operating costs",
          "I compare infrastructure and AI bills with usage. We look at the effect of growth, retries and expiring discounts on the cost of serving another customer.",
        ],
        [
          "Plan the handoff",
          "I prioritize issues that could change the decision, the questions to settle before closing and the work a new owner should schedule in the first 90 days.",
        ],
      ]}
      example="I acquired an AI product in 2024. The people already using it shaped my first decisions."
      link={[
        "What I learned acquiring Summon Worlds",
        "/blog/acquiring-an-ai-company/",
      ]}
      questions={[
        [
          "What access will you need?",
          "Start with a product demo, an architecture overview and someone who can explain a recent release. We can arrange read-only access for a deeper review. Please keep credentials and confidential documents out of the contact form.",
        ],
        [
          "Can you work to a deal deadline?",
          "Share your timeline and the main questions. We’ll agree on a focused scope, what evidence can realistically be checked and which unanswered questions need to be flagged.",
        ],
      ]}
    />
  );
}
