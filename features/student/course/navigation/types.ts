export interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed?: boolean;
  type?: string;
}

export interface SubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
  type?: string;
  sub_sub_sections?: SubSubSection[];
}

export interface Section {
  id: number;
  name: string;
  type?: string;
  sort_order: number;
  completed?: boolean;
  is_published?: boolean;
  sub_sections: SubSection[];
}

export interface NavigationSidebarProps {
  sections?: Section[];
  courseProgress?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  courseId?: string;
  completedItems?: string[];
  courseTitle?: string;
}
