import Link from "next/link";
import { Container, Cta, Heading, ButtonLink } from "@/components/site";
import { ServiceIntro, Steps } from "@/components/site/services";
import { calculator } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "AI Automation Consultant in Philadelphia | Jedidiah Weller",
  "See how I use AI at OpenForge, Startup Wars and Summon Worlds. Explore examples, human review steps and a calculator for comparing AI costs.",
  "/ai-automation/",
);
export default function Automation() {
  return (
    <main id="main-content">
      <ServiceIntro
        index={1}
        title="How we automated nearly 80% of our internal workflows with AI."
        description="I run a software consultancy and two technology products. Across OpenForge, Startup Wars and Summon Worlds, our QA specialists and marketers now contribute code. I help other teams find where that approach makes sense for them."
      />
      <section className="band">
        <Container className="split top">
          <div>
            <Heading label="What the number means">
              How I count a workflow
            </Heading>
          </div>
          <div className="reading">
            <p>
              Nearly 80% is my estimate of the share of recurring internal
              workflows where automation handles part of the work. I count a
              workflow once, even if it involves several AI tools. A person can
              still review and approve the result.
            </p>
            <p>
              For example, if automation handles a step in eight out of ten
              recurring processes, that’s 80% coverage. It tells you nothing
              about hours saved. For that, I time the whole process, including
              review and corrections.
            </p>
            <div className="actions">
              <Link
                href="/blog/automating-workflows-across-three-companies/"
                className="text-link"
              >
                Read the founder story
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <section className="band paper">
        <Container>
          <Heading label="Practical examples">
            Where people stay involved
          </Heading>
          <p className="lead">
            These are three ways I’d set up an AI-assisted workflow with a team.
          </p>
          <Steps
            items={[
              [
                "QA · From a bug report to a regression test",
                "A tester records the failing steps and expected result. A coding assistant like Codex drafts a Playwright test. The tester checks that it fails for the right reason, then an engineer reviews the fix and runs the suite before merging.",
              ],
              [
                "Marketing · From approved copy to a page preview",
                "A marketer gives a coding assistant the approved text and an existing page to follow. A GitHub pull request shows exactly what changed. The marketer checks the mobile preview, links and copy, and a reviewer approves the release.",
              ],
              [
                "AI product · From a model change to a quality check",
                "Replay a sample of prompts against two configurations. A script flags incomplete results and compares latency, retries and cost. A reviewer checks whether the output respects the story and makes the final choice.",
              ],
            ]}
          />
          <div className="actions">
            <ButtonLink href="/blog/qa-and-marketers-shipping-code/" secondary>
              How QA and marketing ship code
            </ButtonLink>
          </div>
        </Container>
      </section>
      <section className="band dark">
        <Container className="split">
          <div>
            <Heading label="AI economics">
              How much does a useful result cost?
            </Heading>
            <p className="lead">
              At Summon Worlds, we cut AI operating costs by 40%. Explore the
              product decisions behind that work, then compare the costs of an
              API, rented GPUs and your own hardware.
            </p>
          </div>
          <div className="actions">
            <ButtonLink href={calculator}>
              Use the AI Cost Calculator
            </ButtonLink>
            <ButtonLink href="/blog/summon-worlds-ai-costs/" secondary>
              Read the cost story
            </ButtonLink>
          </div>
        </Container>
      </section>
      <section className="band">
        <Container className="split top">
          <div>
            <Heading label="AI automation consulting">
              Start with one recurring job
            </Heading>
          </div>
          <Steps
            items={[
              [
                "Find the bottleneck",
                "We watch someone do the work, record the time and rework involved and flag information the tools should never receive.",
              ],
              [
                "Build and test a pilot",
                "We use a sample of real tasks, decide what counts as an acceptable result and compare the pilot with the current process.",
              ],
              [
                "Hand it to the team",
                "I train the people doing the work, document the human checks and fallback steps, and help you decide whether to expand it.",
              ],
            ]}
          />
        </Container>
      </section>
      <Cta title="Which task would you automate first?" />
    </main>
  );
}
