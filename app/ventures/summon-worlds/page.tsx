import { CaseStudy, caseMetadata } from "@/components/site/projects";
import { projects } from "@/lib/projects";

const project = projects.find((p) => p.slug === "summon-worlds")!;
export const metadata = caseMetadata(project);
export default function ProjectPage() {
  return <CaseStudy project={project} />;
}
