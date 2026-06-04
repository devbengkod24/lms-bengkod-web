"use client";
import { createContext, useContext, useState, ReactNode } from "react";

interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed?: boolean;
  type?: string;
}

interface SubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
  sub_sub_sections?: SubSubSection[];
}

interface Section {
  id: number;
  name: string;
  sort_order: number;
  sub_sections: SubSection[];
}

interface CurrentArticle {
  id: number;
  title: string;
  type?: string;
  prev?: { id: number; name: string; type?: string } | null;
  next?: { id: number; name: string; type?: string } | null;
}

interface KursusContextType {
  courseId: string;
  sections: Section[];
  courseTitle: string;
  courseProgress: number;
  completedItems: number[];
  currentArticle: CurrentArticle | null;
  setCurrentArticle: (article: CurrentArticle | null) => void;
  addCompletedItem: (itemId: number) => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const KursusContext = createContext<KursusContextType | null>(null);

export function useKursusContext() {
  const context = useContext(KursusContext);
  if (!context) throw new Error("useKursusContext must be used within KursusProvider");
  return context;
}

export function KursusProvider({
  children,
  courseId,
  initialSections = [],
  initialTitle = "",
  initialProgress = 0,
  initialCompletedItems = [],
}: {
  children: ReactNode;
  courseId: string;
  initialSections?: Section[];
  initialTitle?: string;
  initialProgress?: number;
  initialCompletedItems?: number[];
}) {
  const [courseTitle] = useState(initialTitle);
  const [courseProgress] = useState(initialProgress);
  const [completedItems, setCompletedItems] = useState<number[]>(initialCompletedItems);
  const [currentArticle, setCurrentArticle] = useState<CurrentArticle | null>(null);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);

  const addCompletedItem = (itemId: number) => {
    setCompletedItems((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
  };

  return (
    <KursusContext.Provider value={{ courseId, sections: initialSections, courseTitle, courseProgress, completedItems, currentArticle, setCurrentArticle, addCompletedItem, isSidebarCollapsed, setSidebarCollapsed }}>
      {children}
    </KursusContext.Provider>
  );
}