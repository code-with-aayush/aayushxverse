"use client";

import { useState } from "react";
import { PackageSelectorModal } from "./PackageSelectorModal";

type Project = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
};

type Props = {
  project: Project;
  className?: string;
  children: React.ReactNode;
};

export function DetailsBookCTA({ project, className, children }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)} className={className} style={{ marginTop: 0 }}>
        {children}
      </button>

      <PackageSelectorModal
        project={project}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
