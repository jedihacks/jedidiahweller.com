import { CtoDestination, destinationMetadata } from "../destination";

const title = "How much CTO time do you need?";
const intro =
  "Start with the decision you want someone to own. That tells us whether a few hours of advice will do or your team needs weekly leadership.";
export const metadata = destinationMetadata(
  "engagements",
  "Fractional CTO engagements and fees",
  intro,
);

export default function Engagements() {
  return (
    <CtoDestination title={title} intro={intro}>
      <p>
        <strong>One decision.</strong> If you’re weighing two vendor proposals,
        I can compare the scope, costs and risks and give you a written
        recommendation.
      </p>
      <p>
        <strong>Weekly leadership.</strong> If releases keep slipping, I’ll work
        alongside your team to set priorities, clear blockers and take
        responsibility for delivery.
      </p>
      <p>
        <strong>Budget.</strong> Tell me what you can invest each month and how
        much time you have in mind. I’ll map the work to those limits and send a
        written scope and fee before we start.
      </p>
    </CtoDestination>
  );
}
