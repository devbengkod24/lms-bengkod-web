import { useState } from "react";
import type { CategoryType } from "../types";

export function useSectionDialogs() {
  const [titleSection, setTitleSection] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [sectionType, setSectionType] = useState<CategoryType>("article");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenUpdate, setIsModalOpenUpdate] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const [deleteType, setDeleteType] = useState<"section" | "article">("section");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteParentId, setDeleteParentId] = useState<number | null>(null);
  const [subSectionName, setSubSectionName] = useState("");
  const [subSectionCategory, setSubSectionCategory] = useState<CategoryType>("article");
  const [subSectionParentId, setSubSectionParentId] = useState<number | null>(null);
  const [isModalSubSectionOpen, setIsModalSubSectionOpen] = useState(false);
  const [subSubSectionName, setSubSubSectionName] = useState("");
  const [subSubSectionCategory, setSubSubSectionCategory] = useState<CategoryType>("article");
  const [subSubSectionParentId, setSubSubSectionParentId] = useState<number | null>(null);
  const [subSubSectionSectionId, setSubSubSectionSectionId] = useState<number | null>(null);
  const [isModalSubSubSectionOpen, setIsModalSubSubSectionOpen] = useState(false);

  return {
    titleSection, setTitleSection, sectionId, sectionType, setSectionType,
    isModalOpen, isModalOpenUpdate, isModalOpenDelete, deleteType, deleteId, deleteParentId,
    subSectionName, setSubSectionName, subSectionCategory, setSubSectionCategory, subSectionParentId, isModalSubSectionOpen,
    subSubSectionName, setSubSubSectionName, subSubSectionCategory, setSubSubSectionCategory,
    subSubSectionParentId, subSubSectionSectionId, isModalSubSubSectionOpen,
    handleOpenModal: () => {
      setSectionType("article");
      setTitleSection("");
      setIsModalOpen(true);
    },
    handleCloseModal: () => {
      setIsModalOpen(false);
      setTitleSection("");
      setSectionType("article");
    },
    handleOpenUpdateModal: (id: number, currentName: string) => {
      setIsModalOpenUpdate(true);
      setSectionId(String(id));
      setTitleSection(currentName);
    },
    handleCloseUpdateModal: () => {
      setIsModalOpenUpdate(false);
      setTitleSection("");
      setSectionId("");
    },
    handleOpenDeleteModal: (id: number, type: "section" | "article", parentId?: number) => {
      setIsModalOpenDelete(true);
      setDeleteType(type);
      setDeleteId(id);
      setDeleteParentId(parentId ?? null);
    },
    handleCloseDeleteModal: () => {
      setIsModalOpenDelete(false);
      setDeleteType("section");
      setDeleteId(null);
      setDeleteParentId(null);
    },
    handleOpenModalSubSection: (sid: number) => {
      setSectionId(String(sid));
      setSubSectionParentId(sid);
      setSubSectionName("");
      setSubSectionCategory("article");
      setIsModalSubSectionOpen(true);
    },
    handleCloseModalSubSection: () => {
      setIsModalSubSectionOpen(false);
      setSubSectionName("");
      setSubSectionCategory("article");
      setSubSectionParentId(null);
    },
    handleOpenModalSubSubSection: (subSectionId: number, parentSectionId: number) => {
      setSubSubSectionParentId(subSectionId);
      setSubSubSectionSectionId(parentSectionId);
      setSubSubSectionName("");
      setSubSubSectionCategory("article");
      setIsModalSubSubSectionOpen(true);
    },
    handleCloseModalSubSubSection: () => {
      setIsModalSubSubSectionOpen(false);
      setSubSubSectionName("");
      setSubSubSectionCategory("article");
      setSubSubSectionParentId(null);
    },
  };
}

export type SectionDialogs = ReturnType<typeof useSectionDialogs>;
