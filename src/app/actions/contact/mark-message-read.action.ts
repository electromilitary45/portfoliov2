"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function markMessageReadAction(formData: FormData) {
    const messageId = String(formData.get("messageId") ?? "");
    const isRead = String(formData.get("isRead") ?? "") === "true";
    const redirectTo = String(formData.get("redirectTo") ?? "/admin/mensajes");
    const safeRedirect =
        redirectTo.startsWith("/admin") ? redirectTo : "/admin/mensajes";

    if (!messageId) {
        redirect(`${safeRedirect}?error=missing_message_id`);
    }

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
        .from("contact_messages")
        .update({ is_read: isRead })
        .eq("id", messageId);

    if (error) {
        redirect(`${safeRedirect}?error=update_failed`);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/mensajes");

    const separator = safeRedirect.includes("?") ? "&" : "?";
    redirect(`${safeRedirect}${separator}updated=true`);
}
