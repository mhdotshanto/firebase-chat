import { auth } from "@/auth";
import { firebaseAdmin } from "@/firebase/admin";
import { UserRecord } from "firebase-admin/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
	const session = await auth();
	if (session?.user) {
		let user: UserRecord | undefined;
		
		try {
			user = await firebaseAdmin.auth().getUser(session.user.id);
		} catch (e) {}
		
		if (!user) {
			[user] = await Promise.all([
				firebaseAdmin.auth().createUser({
					uid: session?.user.id,
					emailVerified: true,
					displayName: session?.user.name,
					email: session?.user.email ?? "",
					photoURL: session?.user.image??undefined,
				}),
				firebaseAdmin.firestore()
					.collection("users")
					.doc(session.user.id)
					.set({
						emailVerified: true,
						displayName: session?.user.name,
						email: session?.user.email ?? "",
						photoURL: session?.user.image??null,
						// connectedUserIds: ['cm0af9mjw00039i2cbubx6r7v', 'cm0aefajm00009i2c2iqfzedi', 'cm0ado4ja0006roz6oe6q0hoo'],
					})
			]);
		}
		const token = await firebaseAdmin
			.auth()
			.createCustomToken(session.user.id, {
				connectedUserIds: [
					"cm0af9mjw00039i2cbubx6r7v",
					"cm0aefajm00009i2c2iqfzedi",
					"cm0ado4ja0006roz6oe6q0hoo",
				],
			});
		return NextResponse.json({ token });
	}
}
