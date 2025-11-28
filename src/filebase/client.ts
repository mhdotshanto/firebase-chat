import { S3Client } from "@aws-sdk/client-s3";

export const s3 = new S3Client({
    region: "us-east-1",
    endpoint: "https://s3.filebase.com",
    credentials: {
        accessKeyId: "8F00812A3542A58B0E36",
        secretAccessKey: "DgKZYARxmJC6BTyroilKkFjiaEuv29fwMp1nANKY",
    },
    forcePathStyle: true,
});

export const bucket = "firebase-chat-bucket";

export const corsConfig = {
	Bucket: bucket,
	CORSConfiguration: {
		CORSRules: [
			{
				AllowedHeaders: ["*"],
				AllowedMethods: ["GET", "PUT", "HEAD"],
				AllowedOrigins: ["http://localhost:3000"],
			},
		],
	},
};
