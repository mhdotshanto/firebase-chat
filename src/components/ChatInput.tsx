"use client";
import { getUploadUrl } from "@/actions/s3";
import { firebaseAuth, fireStore } from "@/firebase/client";
import { useWatchMe } from "@/helpers/hooks";
import { MessagePart } from "@/type";
import { PaperClipOutlined, PlusOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, GetProp, Image, Input, Upload, UploadProps } from "antd";
import { RcFile, UploadFile } from "antd/es/upload";
import axios from "axios";
import {
	addDoc,
	collection,
	doc,
	serverTimestamp,
	updateDoc,
} from "firebase/firestore";
import { useRef, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { LinkOutlined } from "@ant-design/icons";

export default function ChatInput({ groupId }: { groupId: string }) {
	const [textInputValue, setTextInputValue] = useState("");
	const [user] = useAuthState(firebaseAuth);
	const { fireTyping } = useWatchMe();
	const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
	const [showUpload, setShowUpload] = useState(false);
	const [previewOpen, setPreviewOpen] = useState(false);
	const [previewImage, setPreviewImage] = useState('');
	const [previewTitle, setPreviewTitle] = useState('');
	const [selectedFiles, setSelectedFiles] = useState<UploadFile[]>([]);
	const [urlPreview, setUrlPreview] = useState<{
		url: string;
		title?: string;
		description?: string;
		image?: string;
	} | null>(null);
console.log("urlPreview", urlPreview);

	const extractUrl = (text: string): string | null => {
		const urlRegex = /(https?:\/\/[^\s]+)/g;
		const matches = text.match(urlRegex);
		return matches ? matches[0] : null;
	};

	const fetchUrlMetadata = async (url: string) => {
		try {
			const response = await fetch('/api/url-metadata', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ url }),
			});
			const data = await response.json();
			
			// Handle relative image paths
			const imageUrl = data.image ? 
				data.image.startsWith('/') ? 
					new URL(data.image, url).toString() : 
					data.image 
				: '';

			setUrlPreview({
				url,
				title: data.title,
				description: data.description,
				image: imageUrl,
			});
		} catch (error) {
			console.error('Error fetching URL metadata:', error);
		}
	};

	const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value;
		setTextInputValue(newValue);
		
		// Handle typing indicator
		fireTyping(groupId);
		if (typingTimerRef.current) {
			clearTimeout(typingTimerRef.current);
		}
		typingTimerRef.current = setTimeout(() => {
			fireTyping(null);
		}, 2000);

		// Check for URLs
		const url = extractUrl(newValue);
		if (url) {
			fetchUrlMetadata(url);
		} else {
			setUrlPreview(null);
		}
	};

	const pressEnterHandler = async (value: string) => {
		if (!user) throw new Error("User is not logged in");

		try {
			const messageParts: MessagePart[] = [];
			const url = extractUrl(value);

			if (!value && !selectedFiles.length) return;
			
			if (value) {
				if (!url) {
                    messageParts.push({
                        type: "text",
                        content: value,
                    });
                }
				if (url && urlPreview) {
					messageParts.push({
						type: "url",
						url: urlPreview.url,
						title: urlPreview.title || '',
						description: urlPreview.description || '',
						image: urlPreview.image || '',
					});
				}
			}

			if (selectedFiles.length) {
				selectedFiles.map((file) => {
					const path = file.response?.path;
					if (!path) throw new Error("File path is not available");
					const fileType = file.type || '';

					if (fileType.startsWith('image/')) {
						messageParts.push({
							type: 'image',
							file_type: fileType,
							path,
							name: file.name,
						});
					}else if (fileType.startsWith('audio/')) {
						messageParts.push({
							type: 'audio',
							file_type: fileType,
							path,
							name: file.name,
						});
					}else if (fileType.startsWith('video/')) {
						messageParts.push({
							type: 'video',
							file_type: fileType,
							path,
							name: file.name,	
						})
					}else {
						messageParts.push({
							type: 'file',
							file_type: fileType,
							path,
							name: file.name,
						});	
					}


				});
			}

			if (messageParts.length > 0) {
				const groupDocRef = doc(fireStore, "groups", groupId);
				const messagesSubCollectionRef = collection(groupDocRef, "messages");
				
				const messageDocRef = await addDoc(messagesSubCollectionRef, {
					senderId: user.uid,
					createdAt: serverTimestamp(),
					viewers: [user.uid],
					parts: messageParts,
				});
	
				await updateDoc(groupDocRef, {
					updatedAt: serverTimestamp(),
					lastMessage: `groups/${groupId}/messages/${messageDocRef.id}`,
				});
				setTextInputValue("");
				setSelectedFiles([]);
				setShowUpload(false);
				setUrlPreview(null);
			}
			console.log("Group updated with last message path and message added successfully!");
		} catch (e) {
			console.error("Error updating group and adding message: ", e);
		}
	};

	const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => setSelectedFiles(newFileList);

	const uploadProps: UploadProps = {
		multiple: true,
		fileList: selectedFiles,
		onRemove: (file) => {
			setSelectedFiles(prev => prev.filter(f => f.uid !== file.uid));
			return true;
		},
		onChange: handleChange,
	};

	const getFileUploadUrl = async (file: RcFile) => {
		const sanitizedName = file.name.replace(/\s+/g, '_');
		const key = `chats/${groupId}/${(file as RcFile).lastModifiedDate}_${sanitizedName}`;
		const response = await getUploadUrl(key, file.type);
		const url = response.url;
		if (url) return url
		throw new Error("Could not get upload URL");
	}

	const uploadToS3CustomRequest: UploadProps['customRequest'] = async (options) => {
		const { file, action, onSuccess, onProgress } = options;
		if (typeof file === "string") throw new Error("File is not an object");
		const sanitizedName = (file as RcFile).name.replace(/\s+/g, '_');
		const key = `chats/${groupId}/${(file as RcFile).lastModifiedDate}_${sanitizedName}`;
		await axios.put(action, file, {
			headers: {
				'Content-type': file.type,
				'Access-Control-Allow-Origin': '*',
			},
			onUploadProgress: (progressEvent: any) => {
				const { loaded, total } = progressEvent;
				onProgress?.({
					percent: Math.round((loaded / (total ?? 1)) * 100),
				});
			},
		});

		onSuccess?.({
			path: key
		});
	}

	type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

	const getBase64 = (file: FileType): Promise<string> =>
		new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.readAsDataURL(file);
			reader.onload = () => resolve(reader.result as string);
			reader.onerror = (error) => reject(error);
		});



	const handlePreview = async (file: UploadFile) => {
		if (!file.url && !file.preview) {
			file.preview = await getBase64(file.originFileObj as FileType);
		}
		setPreviewImage(file.url || (file.preview as string));
		setPreviewOpen(true);
		setPreviewTitle(file.name || file.url!.substring(file.url!.lastIndexOf('/') + 1));
	};

	return (
		<div className="w-full h-28 rounded-lg border relative bg-white">
			{showUpload && (
				<div className="absolute -top-[132px] w-full h-32 bg-white shadow-md rounded-lg">
					<Upload
						action={getFileUploadUrl}
						customRequest={uploadToS3CustomRequest}
						{...uploadProps}
						listType="picture-card"
						onPreview={handlePreview}
						className="w-full h-full upload-list-inline"
						fileList={selectedFiles}
					>
						{selectedFiles.length ? (
							<div>
								<PlusOutlined />
								<div style={{ marginTop: 8 }}>Upload</div>
							</div>
						) : (
							<div className="full-width-input-layover">
								<p className="ant-upload-drag-icon">
									<UploadOutlined />
								</p>
								<p className="ant-upload-text">
									Click or drag files to this area to upload
								</p>
							</div>
						)}
					</Upload>
					<Image
						style={{ display: 'none' }}
						preview={{
							visible: previewOpen,
							onVisibleChange: (visible) => setPreviewOpen(visible),
							afterOpenChange: (visible) => !visible && setPreviewImage(''),
						}}
						src={previewImage}
						alt={previewTitle}
						className="bg-black"
					/>
				</div>
			)}
			{urlPreview && (
				<div className="absolute -top-[100px] w-full bg-white shadow-md rounded-lg p-2">
					<div className="flex items-center gap-2 border rounded-lg p-2">
						{urlPreview.image && (
							// eslint-disable-next-line @next/next/no-img-element
							<img
								src={urlPreview.image} 
								alt={urlPreview.title || 'Preview'} 
								className="w-16 h-16 object-cover rounded"
							/>
						)}
						<div className="flex-1 overflow-hidden">
							<div className="flex items-center gap-1 text-blue-500">
								<LinkOutlined />
								<span className="text-sm truncate">{urlPreview.url}</span>
							</div>
							{urlPreview.title && (
								<p className="font-medium text-sm truncate">{urlPreview.title}</p>
							)}
							{urlPreview.description && (
								<p className="text-xs text-gray-500 line-clamp-2">{urlPreview.description}</p>
							)}
						</div>
					</div>
				</div>
			)}
			<Input.TextArea
				allowClear
				placeholder="Type a message..."
				size="large"
				variant="borderless"
				onChange={handleTextChange}
				value={textInputValue}
				style={{ width: "100%" }}
				onPressEnter={(e) => {
					if (e.key === 'Enter' && !e.shiftKey) {
						e.preventDefault();
						pressEnterHandler(textInputValue);
					}
				}}
			/>
			<div className="p-1 border-t">
				<Button
					icon={<PaperClipOutlined />}
					type="dashed"
					onClick={() => setShowUpload(!showUpload)}
				/>
			</div>
		</div>
	);
}
