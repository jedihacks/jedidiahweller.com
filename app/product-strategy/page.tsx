import { SpecialistPage } from "@/components/site/services";
import { pageMetadata } from "@/lib/seo";
const description =
  "I work with founders and product teams to test an idea, design the experience and ship a first version to real customers.";
export const metadata = pageMetadata(
  "Product Strategy & Software Development | Jedidiah Weller",
  description,
  "/product-strategy/",
);
export default function Product() {
  return (
    <SpecialistPage
      index={2}
      title="What should we build first?"
      description={description}
      deliverable="A tested prototype, a release plan your engineers can estimate and a clear way to tell whether customers find the product useful."
      steps={[
        [
          "Customer research",
          "We watch how people solve the problem today. If their current workaround is good enough, we learn that before paying to replace it.",
        ],
        [
          "Product strategy",
          "I sketch the smallest complete journey and test it with customers. We rank features by what changes a user’s decision to try the product or come back.",
        ],
        [
          "Design and development",
          "I pair with designers and engineers to build a working path through the interface, API and data layer. Then we plan the rest of the release around what we learned.",
        ],
        [
          "Launch and follow-up",
          "We release to a small group, check where users drop out, and compare support requests with what we saw in testing. That evidence guides the next release.",
        ],
      ]}
      example="King Arthur Baking needed a recipe library that worked at the kitchen counter."
      link={["Explore the mobile app case study", "/work/king-arthur/"]}
      questions={[
        [
          "Can we work on an existing product?",
          "Yes. We can take a single journey, such as signup or checkout, and test where customers struggle before changing the whole application.",
        ],
        [
          "Who builds the software?",
          "I can lead your internal team, pair with an existing partner or bring in OpenForge for design and engineering. We agree on responsibilities before work begins.",
        ],
      ]}
    />
  );
}
