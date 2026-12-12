import { unstable_rethrow } from "next/navigation";
import { getAdminProjects } from "@/features/projects/project.service";
import { getAllBlogPostsForAdmin } from "@/features/blog/blog-post.service";
import { getAdminExperiences } from "@/features/profile/profile.service";
import { getAdminEducation } from "@/features/profile/profile.service";
import { getAdminCertificates } from "@/features/profile/profile.service";
import { getAdminProfile } from "@/features/profile/profile.service";
import type { Project } from "@/features/projects/project.type";
import type { BlogPost } from "@/features/blog/blog-post.type";

export type ContentStats = {
  total: number;
  published: number;
  draft: number;
  archived: number;
};

export type AttentionItem = {
  id: string;
  label: string;
  detail: string;
  href: string;
  tone: "alert" | "warn" | "info";
};

export type DashboardRecentItem = {
  id: string;
  title: string;
  status: Project["status"] | BlogPost["status"];
  href: string;
  date?: string;
  tags?: string[];
};

export type DashboardData = {
  projects: ContentStats;
  blogPosts: ContentStats;
  experiences: number;
  education: number;
  certificates: number;
  projectsWithoutImage: number;
  profileIncomplete: boolean;
  attention: AttentionItem[];
  draftProjects: DashboardRecentItem[];
  draftPosts: DashboardRecentItem[];
  recentProjects: DashboardRecentItem[];
  recentPosts: DashboardRecentItem[];
};

function computeStats<T extends { status: string }>(items: T[]): ContentStats {
  return {
    total: items.length,
    published: items.filter((i) => i.status === "published").length,
    draft: items.filter((i) => i.status === "draft").length,
    archived: items.filter((i) => i.status === "archived").length,
  };
}

function emptyDashboard(): DashboardData {
  return {
    projects: { total: 0, published: 0, draft: 0, archived: 0 },
    blogPosts: { total: 0, published: 0, draft: 0, archived: 0 },
    experiences: 0,
    education: 0,
    certificates: 0,
    projectsWithoutImage: 0,
    profileIncomplete: false,
    attention: [],
    draftProjects: [],
    draftPosts: [],
    recentProjects: [],
    recentPosts: [],
  };
}

export async function getDashboardData(
  unreadMessages = 0,
): Promise<DashboardData> {
  try {
    const [projects, posts, experiences, education, certificates, profile] =
      await Promise.all([
        getAdminProjects(),
        getAllBlogPostsForAdmin(),
        getAdminExperiences(),
        getAdminEducation(),
        getAdminCertificates(),
        getAdminProfile(),
      ]);

    const projectStats = computeStats(projects);
    const blogStats = computeStats(posts);
    const projectsWithoutImage = projects.filter((p) => !p.imageUrl).length;
    const profileIncomplete =
      !profile.headline.trim() || !profile.summary.trim() || !profile.avatarUrl;

    const sortedProjects = [...projects].sort(
      (a, b) =>
        new Date(b.createdAt ?? "").getTime() -
        new Date(a.createdAt ?? "").getTime(),
    );

    const sortedPosts = [...posts].sort((a, b) => {
      const dateA = a.publishedAt ?? "";
      const dateB = b.publishedAt ?? "";
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });

    const draftProjects = sortedProjects
      .filter((p) => p.status === "draft")
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        date: p.createdAt ?? "",
        href: "/admin/proyectos",
      }));

    const draftPosts = sortedPosts
      .filter((p) => p.status === "draft")
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        tags: p.tags,
        date: p.publishedAt ?? "",
        href: "/admin/blog",
      }));

    const attention: AttentionItem[] = [];

    if (unreadMessages > 0) {
      attention.push({
        id: "unread-messages",
        label: `${unreadMessages} mensaje${unreadMessages === 1 ? "" : "s"} sin leer`,
        detail: "Revisa la bandeja de contacto",
        href: "/admin/mensajes",
        tone: "alert",
      });
    }

    if (projectStats.draft > 0) {
      attention.push({
        id: "draft-projects",
        label: `${projectStats.draft} proyecto${projectStats.draft === 1 ? "" : "s"} en borrador`,
        detail: "Listos para revisar o publicar",
        href: "/admin/proyectos",
        tone: "warn",
      });
    }

    if (blogStats.draft > 0) {
      attention.push({
        id: "draft-posts",
        label: `${blogStats.draft} post${blogStats.draft === 1 ? "" : "s"} en borrador`,
        detail: "Continúa o publica desde el blog",
        href: "/admin/blog",
        tone: "warn",
      });
    }

    if (projectsWithoutImage > 0) {
      attention.push({
        id: "projects-no-image",
        label: `${projectsWithoutImage} proyecto${projectsWithoutImage === 1 ? "" : "s"} sin imagen`,
        detail: "Mejora la presentación pública",
        href: "/admin/proyectos",
        tone: "info",
      });
    }

    if (profileIncomplete) {
      attention.push({
        id: "profile-incomplete",
        label: "Perfil incompleto",
        detail: "Falta headline, resumen o avatar",
        href: "/admin/perfil",
        tone: "info",
      });
    }

    return {
      projects: projectStats,
      blogPosts: blogStats,
      experiences: experiences.length,
      education: education.length,
      certificates: certificates.length,
      projectsWithoutImage,
      profileIncomplete,
      attention,
      draftProjects,
      draftPosts,
      recentProjects: sortedProjects.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        date: p.createdAt ?? "",
        href: "/admin/proyectos",
      })),
      recentPosts: sortedPosts.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        tags: p.tags,
        date: p.publishedAt ?? "",
        href: "/admin/blog",
      })),
    };
  } catch (err) {
    unstable_rethrow(err);
    return emptyDashboard();
  }
}
