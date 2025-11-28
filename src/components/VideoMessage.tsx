import type { VideoMessage } from "@/type";
import { DownloadOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useState, useEffect } from "react";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { bucket, s3 } from "@/filebase/client";
import { getDownloadUrl } from "@/actions/s3";

export default function VideoMessage({
    videoMessage
}: {
    videoMessage: VideoMessage;
}) {
    const [videoUrl, setVideoUrl] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
console.log("videoMessage", videoMessage);

    useEffect(() => {
        const getPresignedUrl = async () => {
            try {
                const command = new GetObjectCommand({
                    Bucket: bucket,
                    Key: videoMessage.path,
                });
                const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
                setVideoUrl(url);
            } catch (error) {
                console.error("Error getting presigned URL:", error);
            } finally {
                setLoading(false);
            }
        };
        getPresignedUrl();
    }, [videoMessage.path]);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            // const downloadUrl = await getDownloadUrl();
            const response = await fetch(downloadUrl.url);

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = videoMessage.name;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            setDownloading(false);
        } catch (error) {
            setDownloading(false);
            console.error("Error downloading video:", error);
        }
    };

    return (
        <div className="max-w-[300px] rounded-lg overflow-hidden p-2">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm truncate flex-1">
                    {videoMessage.name}
                </span>
                <Button 
                    type="default"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    size="small"
                    shape="circle"
                    disabled={downloading}
                    loading={downloading}
                />
            </div>
            <div className="relative">
                <video 
                    src={videoUrl}
                    controls
                    className="w-full rounded"
                    preload="metadata"
                />
            </div>
        </div>
    );
}