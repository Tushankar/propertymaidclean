import {
  Armchair,
  Briefcase,
  Building2,
  Home,
  KeyRound,
  Leaf,
  Sparkles,
  Square,
  Sun,
} from "lucide-react";
import type { ServiceIconKey } from "@/data/services";

export function ServiceIcon({
  icon,
  className = "h-6 w-6",
}: {
  icon: ServiceIconKey;
  className?: string;
}) {
  switch (icon) {
    case "home":
      return <Home className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "key":
      return <KeyRound className={className} aria-hidden="true" />;
    case "building":
      return <Building2 className={className} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase className={className} aria-hidden="true" />;
    case "window":
      return <Square className={className} aria-hidden="true" />;
    case "airbnb":
      return <Sun className={className} aria-hidden="true" />;
    case "carpet":
      return <Armchair className={className} aria-hidden="true" />;
    case "gardening":
      return <Leaf className={className} aria-hidden="true" />;
  }
}
