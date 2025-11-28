import type { AudioMessage } from "@/type";
import { DownloadOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useState, useEffect } from "react";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { bucket, s3 } from "@/filebase/client";

export default function AudioMessage({
    audioMessage
}: {
    audioMessage: AudioMessage;
}) {
    const [audioUrl, setAudioUrl] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const getPresignedUrl = async () => {
            try {
                const command = new GetObjectCommand({
                    Bucket: bucket,
                    Key: audioMessage.path,
                });
                const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
                setAudioUrl(url);
            } catch (error) {
                console.error("Error getting presigned URL:", error);
            } finally {
                setLoading(false);
            }
        };

        getPresignedUrl();
    }, [audioMessage.path]);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            const response = await fetch(audioUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = audioMessage.name;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error("Error downloading audio:", error);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="max-w-[300px] rounded-lg overflow-hidden p-2">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm truncate flex-1">
                    {audioMessage.name}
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
                <audio 
                    src={audioUrl}
                    controls
                    className="w-full"
                    preload="metadata"
                />
            </div>
        </div>
    );
}