import { CtoDestination, destinationMetadata } from "../destination";

const title = "A founder working with your team";
const intro =
  "I’m Jedi, a Philadelphia-based founder and CTO. I’ve led software teams at OpenForge and built products of my own, including Startup Wars.";
export const metadata = destinationMetadata(
  "experience",
  "CTO experience and client feedback",
  intro,
);

export default function Experience() {
  return (
    <CtoDestination title={title} intro={intro}>
      <p>
        When a vendor recommends a rewrite, I can review the code with your
        engineers, work through the tradeoffs with you and help the team deliver
        what we decide.
      </p>
      <figure>
        <blockquote className="text-xl font-semibold leading-8">
          “Jedi &amp; team delivered high-caliber products that adhered to
          strict healthcare compliance requirements. Three years later, the work
          they did remains functional and in-use.”
        </blockquote>
        <figcaption className="mt-4">
          <strong>Chris Betz</strong>
          <br />
          CTO, New Ocean Health Solutions
        </figcaption>
      </figure>
    </CtoDestination>
  );
}
