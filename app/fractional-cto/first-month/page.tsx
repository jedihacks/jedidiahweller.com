import { CtoDestination, destinationMetadata } from "../destination";

const title = "Your first month with a fractional CTO";
const intro =
  "If you have a release at risk, here’s how I’d spend the first four weeks with your team.";
export const metadata = destinationMetadata("first-month", title, intro);

export default function FirstMonth() {
  return (
    <CtoDestination title={title} intro={intro}>
      <p>
        <strong>Week one.</strong> We agree on what customers need by the
        deadline. I review the backlog and talk to the people closest to the
        work.
      </p>
      <p>
        <strong>Weeks two and three.</strong> We test the riskiest assumption,
        cut nonessential scope and give each remaining decision an owner.
      </p>
      <p>
        <strong>Week four.</strong> You get a 90-day engineering plan that shows
        who’s responsible for each milestone, what could delay it and what we’ve
        chosen to postpone.
      </p>
    </CtoDestination>
  );
}
