import type { FileMessage } from "@/type";
import { DownloadOutlined, FileOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useState, useEffect } from "react";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { bucket, s3 } from "@/filebase/client";

export default function FileMessage({
    fileMessage
}: {
    fileMessage: FileMessage;
}) {
    const [fileUrl, setFileUrl] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const getPresignedUrl = async () => {
            try {
                const command = new GetObjectCommand({
                    Bucket: bucket,
                    Key: fileMessage.path,
                });
                const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
                setFileUrl(url);
            } catch (error) {
                console.error("Error getting presigned URL:", error);
            } finally {
                setLoading(false);
            }
        };

        getPresignedUrl();
    }, [fileMessage.path]);

    const handleDownload = async () => {
        setDownloading(true);
        try {
            const response = await fetch(fileUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileMessage.name;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error("Error downloading file:", error);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="max-w-[300px] rounded-lg overflow-hidden p-2">
            <div className="flex items-center gap-2">
                <FileOutlined className="text-2xl"/>
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                        {fileMessage.name}
                    </div>
                    <div className="text-xs">
                        {fileMessage.file_type}
                    </div>
                </div>
                <Button 
                    type="default"
                    shape="circle"
                    icon={<DownloadOutlined color="#ffff"/>}
                    onClick={handleDownload}
                    size="small"
                    disabled={downloading}
                    loading={downloading}
                />
            </div>
        </div>
    );
}