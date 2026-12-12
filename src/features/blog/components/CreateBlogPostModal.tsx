"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { CreateBlogPostForm } from "./CreateBlogPostForm";

type CreateBlogPostModalProps = {
  defaultOpen?: boolean;
};

export function CreateBlogPostModal({
  defaultOpen = false,
}: CreateBlogPostModalProps) {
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
        Nuevo artículo
      </button>

      <Modal
        title="Crear artículo"
        description="Completa la información del blog post. Puedes guardarlo como borrador o publicarlo directamente."
        isOpen={isOpen}
        onClose={handleClose}
      >
        <CreateBlogPostForm />
      </Modal>
    </>
  );
}
