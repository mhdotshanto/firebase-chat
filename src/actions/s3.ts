"use server"
import { bucket, corsConfig, s3 } from "@/filebase/client";
import { firebaseAdmin } from "@/firebase/admin";
import { fireStore } from "@/firebase/client";
import { GetObjectCommand, PutBucketCorsCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { doc, getDoc } from "firebase/firestore";


export const getUploadUrl = async (key: string, type: string) => {
	if (!key?.length || !type?.length)
		return { message: "Bad Request" };

	const putBucketCorsCommand = new PutBucketCorsCommand(corsConfig);
    const [url, _] = await Promise.all([
		getSignedUrl(
			s3,
			new PutObjectCommand({
				Bucket: bucket,
				Key: key,
				ContentType: type,
			}),
			{ expiresIn: 300 }
		),
		s3.send(putBucketCorsCommand),
	]);
    if (typeof url !== "string") throw new Error("Invalid URL");
    return { url };
}


export const getDownloadUrl = async ({ groupId, messageId }:{ groupId: string, messageId: string, partIndex: number }) => {

	if (!groupId?.length || !messageId?.length)
		return { message: "Bad Request" };
	const messageRef = firebaseAdmin.firestore().collection('groups').doc(groupId).collection('messages').doc(messageId);
	const messageSnap = await messageRef.get();
	console.log(messageSnap);
	return null;
	// const key = messageSnap.exists() ? `${groupId}/${messageId}` : null;
	// if (!key) throw new Error('Message not found');
	
	
	const command = new GetObjectCommand({
		Bucket: bucket,
		Key: key,
	});
	const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
	return { url };
} 