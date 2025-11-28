import { NextRequest, NextResponse } from "next/server";
import { signIn } from "@/auth";

export async function GET(request: NextRequest) {
	const email = request.nextUrl.searchParams.get("email");
	if (!email) {
		return new Response("No email provided", { status: 400 });
	}
	const data = await signIn("credentials", {
		email,
		redirect: true,
		redirectTo: "/",
	});

	return NextResponse.json(data);
}
