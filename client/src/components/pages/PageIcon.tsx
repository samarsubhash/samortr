import {
  BookOpen,
  Code2,
  Compass,
  FileText,
  Folder,
  Lightbulb,
  Rocket,
  Sparkles,
  Target,
} from "lucide-react";

const iconMap = {
  "file-text": FileText,
  book: BookOpen,
  code: Code2,
  compass: Compass,
  folder: Folder,
  lightbulb: Lightbulb,
  rocket: Rocket,
  sparkles: Sparkles,
  target: Target,
} as const;

export type PageIconKey = keyof typeof iconMap;
export const PAGE_ICON_KEYS = Object.keys(iconMap) as PageIconKey[];

export function PageIcon({
  name,
  className = "h-4 w-4",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = iconMap[(name ?? "file-text") as PageIconKey] ?? FileText;
  return <Icon className={className} />;
}
