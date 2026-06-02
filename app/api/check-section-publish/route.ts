import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL_BENGKEL_KODING || "http://localhost:8000";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const courseId = searchParams.get("course_id");
  const subSectionId = searchParams.get("sub_section_id");

  if (!courseId || !subSectionId) {
    return NextResponse.json(
      { error: "Missing course_id or sub_section_id" },
      { status: 400 }
    );
  }

  try {
    // Get access_token from cookie header
    const cookieHeader = request.headers.get("cookie") || "";
    const access_token = cookieHeader
      .split(";")
      .find((c) => c.trim().startsWith("access_token="))
      ?.split("=")[1];

    if (!access_token) {
      return NextResponse.json(
        { error: "Access token not found" },
        { status: 401 }
      );
    }

    // Proxy to backend unified endpoint (server-to-server, no CORS issue)
    // Try with /api prefix first
    let backendUrl = `${API_URL}/api/v3/courses/${courseId}/sections?include_progress=true`;
    let response = await fetch(backendUrl, {
      headers: {
        Authorization: `Bearer ${access_token.trim()}`,
      },
    });

    // If 404, try without /api prefix
    if (!response.ok) {
      console.log(`First attempt failed (${response.status}), trying without /api prefix`);
      backendUrl = `${API_URL}/v3/courses/${courseId}/sections?include_progress=true`;
      response = await fetch(backendUrl, {
        headers: {
          Authorization: `Bearer ${access_token.trim()}`,
        },
      });
    }

    if (!response.ok) {
      throw new Error(`Backend responded with status ${response.status}`);
    }

    const data = await response.json();
    const sections = data.sections || [];

    // Find the parent section of the requested sub_section_id
    let parentSectionPublished = false;
    let parentSectionId: number | null = null;
    let subSectionFound = false;

    for (const section of sections) {
      for (const sub of section.sub_sections || []) {
        if (sub.id === Number(subSectionId)) {
          subSectionFound = true;
          parentSectionId = section.id;
          parentSectionPublished = section.is_published === 1 || section.is_published === true;
          break;
        }
        // Check sub_sub_sections
        for (const subSub of sub.sub_sub_sections || []) {
          if (subSub.id === Number(subSectionId)) {
            subSectionFound = true;
            parentSectionId = section.id;
            parentSectionPublished = section.is_published === 1 || section.is_published === true;
            break;
          }
        }
        if (subSectionFound) break;
      }
      if (subSectionFound) break;
    }

    // Find first published sub-section for redirect
    let firstPublishedSubSectionId: number | null = null;
    for (const section of sections) {
      if (section.is_published === 1 || section.is_published === true) {
        for (const sub of section.sub_sections || []) {
          firstPublishedSubSectionId = sub.id;
          break;
        }
        if (firstPublishedSubSectionId) break;
      }
    }

    return NextResponse.json({
      sub_section_found: subSectionFound,
      parent_section_id: parentSectionId,
      parent_section_published: parentSectionPublished,
      first_published_sub_section_id: firstPublishedSubSectionId,
    });
  } catch (error: any) {
    console.error("Error checking section publish status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to check section publish status" },
      { status: 500 }
    );
  }
}