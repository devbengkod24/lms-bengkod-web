import { NextResponse } from "next/server";
import { createRequest } from "../request";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const courseId = searchParams.get("course_id");

    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (courseId) params.append("course_id", courseId);

    const response = await createRequest(`/api/v1/admin/templates?${params}`);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { message: "Failed to fetch templates", templates: [] },
      { status: 500 }
    );
  }
}