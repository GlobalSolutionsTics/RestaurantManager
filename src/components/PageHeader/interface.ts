import type { PageHeaderContent } from "./types";

export interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: PageHeaderContent;
  actions?: PageHeaderContent;
}
