import { CaseStudy, caseMetadata } from "@/components/site/projects";
import { projects } from "@/lib/projects";

const project = projects.find((p) => p.slug === "startup-wars")!;
export const metadata = caseMetadata(project);
export default function ProjectPage() {
  return <CaseStudy project={project} />;
}
