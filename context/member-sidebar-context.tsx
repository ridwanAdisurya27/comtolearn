"use client";

import React, { createContext, useContext, useState } from "react";

type MemberSidebarContextType = {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggle: () => void;
};

const MemberSidebarContext = createContext<MemberSidebarContextType | undefined>(
  undefined,
);

export function MemberSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(true);

  const toggle = () => setIsOpen((prev) => !prev);

  return (
    <MemberSidebarContext.Provider value={{ isOpen, setIsOpen, toggle }}>
      {children}
    </MemberSidebarContext.Provider>
  );
}

export function useMemberSidebar() {
  const context = useContext(MemberSidebarContext);
  if (!context) {
    throw new Error(
      "useMemberSidebar must be used within a MemberSidebarProvider",
    );
  }
  return context;
}
