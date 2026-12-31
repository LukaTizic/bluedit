import {
  Briefcase,
  CircleHelp,
  ExternalLink,
  Home,
  Star,
  Tag,
  User,
  Users,
} from "lucide-react";

export const sidebarLinks = [
  {
    icon: Home,
    route: "/",
    label: "Home",
  },
  {
    icon: Users,
    route: "/community",
    label: "Community",
  },
  {
    icon: Star,
    route: "/collection",
    label: "Collections",
  },
  {
    icon: Briefcase,
    route: "/jobs",
    label: "Jobs",
  },
  {
    icon: Tag,
    route: "/tags",
    label: "Tags",
  },
  {
    icon: User,
    route: "/profile",
    label: "Profile",
  },
  {
    icon: CircleHelp,
    route: "/ask-question",
    label: "Ask a question",
  },
  {
    icon: ExternalLink,
    route: "https://github.com/LukaTizic",
    label: "Semper",
  },
];
