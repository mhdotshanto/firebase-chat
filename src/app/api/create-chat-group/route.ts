import { firebaseAdmin } from "@/firebase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
	const {
		users,
		name,
		description,
		logo,
	}: {
		users: string[];
		name: string;
		description?: string;
		logo?: string;
	} = await request.json();
	if (!users.length) {
		return new Response("No users provided", { status: 400 });
	}
	const group = await firebaseAdmin
		.firestore()
		.collection("groups")
		.add({
			name,
			description,
			logo,
			createdAt: new Date(),
			updatedAt: new Date(),
			participants: users
		});

	return NextResponse.json({ id: group.id });
}
