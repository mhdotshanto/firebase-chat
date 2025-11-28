import * as admin from "firebase-admin";
import serviceAccount from "@/res/firebase-service-account.json";

export const firebaseAdmin = admin.apps.length?admin.app():admin.initializeApp({
	// @ts-ignore
	credential: admin.credential.cert(serviceAccount),
});
