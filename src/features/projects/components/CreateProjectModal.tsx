"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { CreateProjectForm } from "@/features/projects/components/CreateProjectForm";

type CreateProjectModalProps = {
  defaultOpen?: boolean;
};

export function CreateProjectModal({
  defaultOpen = false,
}: CreateProjectModalProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  function handleClose() {
    setIsOpen(false);
    if (defaultOpen) {
      router.replace(pathname, { scroll: false });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="border border-white bg-white px-6 py-3 text-sm font-medium text-neutral-950 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
      >
        Nuevo proyecto
      </button>

      <Modal
        title="Crear proyecto"
        description="Completa la información base del proyecto. Luego podremos agregar edición, imágenes y publicación avanzada."
        isOpen={isOpen}
        onClose={handleClose}
      >
        <CreateProjectForm />
      </Modal>
    </>
  );
}
