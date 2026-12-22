import { CtoDestination, destinationMetadata } from "../destination";

const title = "Request a CTO call";
const intro =
  "Tell me what’s at stake for your team and when you need a decision.";
export const metadata = destinationMetadata(
  "inquiry",
  "Request a fractional CTO call",
  intro,
);

export default function Inquiry() {
  return (
    <CtoDestination title={title} intro={intro}>
      <p>
        I’ll read your note personally. We’ll use the first call to decide
        whether a focused review or ongoing technical leadership would help.
      </p>
      <p>Please leave out passwords and sensitive customer details.</p>
    </CtoDestination>
  );
}
