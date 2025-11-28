import type { ImageMessage } from "@/type";
import { Image, Spin } from "antd";
import { useState, useEffect } from "react";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { bucket, s3 } from "@/filebase/client";

export default function ImageMessage({
    imageMessage
}: {
    imageMessage: ImageMessage;
}) {
    const [imageUrl, setImageUrl] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    console.log("imageMessage", imageMessage);
    

    useEffect(() => {
        const getPresignedUrl = async () => {
            try {
                setLoading(true);
                setError(false);
                const command = new GetObjectCommand({
                    Bucket: bucket,
                    Key: decodeURIComponent(imageMessage.path),
                });
                const url = await getSignedUrl(s3, command, { 
                    expiresIn: 3600,
                });
                setImageUrl(url);
            } catch (error) {
                console.error("Error getting presigned URL:", error);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        getPresignedUrl();
    }, [imageMessage.path]);
    console.log("imageUrl", imageUrl);
    
    if (loading) {
        return (
            <div className="flex justify-center items-center p-4">
                <Spin />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-red-500 text-sm">
                Failed to load image
            </div>
        );
    }

    return (
        <div className="max-w-[300px] rounded-lg overflow-hidden">
            <Image
                src={imageUrl}
                alt={imageMessage.name}
                className="w-full h-auto"
                preview={true}
                loading="lazy"
                onError={() => setError(true)}
            />
            <div className="mt-1 text-sm">
                {imageMessage.name}
            </div>
        </div>
    );
}
