import { bucket, corsConfig, s3 } from "@/filebase/client";
import { PutBucketCorsCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const {
		key,
		type,
	}: {
		key?: string;
		type?: string;
	} = await request.json();
    if (!key?.length || !type?.length)
		return NextResponse.json({ message: "Bad Request" }, { status: 422 });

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
    return NextResponse.json({ url }, { status: 201 });

}