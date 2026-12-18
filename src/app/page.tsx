import { HomeContent } from "@/components/home/home-content";
import { getVisibleProjects } from "@/data/projects";

export default function HomePage() {
  return <HomeContent projects={getVisibleProjects()} />;
}
