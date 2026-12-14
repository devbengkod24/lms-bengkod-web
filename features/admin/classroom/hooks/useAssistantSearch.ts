"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { AssistantItem, PremiumClassForm } from "../types";
import { searchAssistants } from "../services/classroomService";
import { toggleAssistantId } from "../utils/classroomForm";

export function useAssistantSearch(setFormData: Dispatch<SetStateAction<PremiumClassForm>>) {
  const [assistantSearch, setAssistantSearch] = useState("");
  const [assistantResults, setAssistantResults] = useState<AssistantItem[]>([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [selectedAssistantItems, setSelectedAssistantItems] = useState<AssistantItem[]>([]);

  useEffect(() => {
    const term = assistantSearch.trim();
    if (term.length < 2) {
      setAssistantResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setAssistantLoading(true);
      try {
        setAssistantResults(await searchAssistants(term));
      } catch {
        setAssistantResults([]);
      } finally {
        setAssistantLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [assistantSearch]);

  const toggleAssistant = (a: AssistantItem) => {
    setFormData((prev) => ({ ...prev, assistants: toggleAssistantId(prev.assistants, a.id) }));
    setSelectedAssistantItems((prev) =>
      prev.some((x) => x.id === a.id) ? prev : [...prev, a]
    );
  };

  const getAssistantName = (id: number) =>
    selectedAssistantItems.find((a) => a.id === id);

  return { assistantSearch, setAssistantSearch, assistantResults, assistantLoading, toggleAssistant, getAssistantName, setSelectedAssistantItems };
}
