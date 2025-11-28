export interface Conversation {
    id: string,
    name: string,
    logo: string,
    lastMessage: string;
    participants?: string[];
}

export interface User{
    id: string;
    email: string;
    emailVerified: boolean;
    photoURL: string | null;
    displayName: string;
}


export type TextMessage = {
	type: 'text';
	content: string;
}

export type ImageMessage = {
	type: 'image';
	file_type: string;
	path: string;
	name: string;
}

export type AudioMessage = {
	type: 'audio';
	file_type: string;
	path: string;
	name: string;
}

export type VideoMessage = {
	type: 'video';
	file_type: string;
	path: string;
	name: string;
}

export type FileMessage = {
	type: 'file';
	file_type: string;
	path: string;	
    name: string;
}

export type UrlMessage = {
	type: 'url';
	title: string;
	description: string;
	image: string;
	url: string;
}

export type CustomOfferMessage = {
	type: 'custom_offer';
	title: string;
	description: string;
	amount: number;	
}

export type PaymentRequestMessage = {
	type: 'payment_request';
	title: string;
	description: string;
	invoice_url: string;
	amount: number;	
}

export type MessagePart = TextMessage | ImageMessage | AudioMessage | VideoMessage | FileMessage | UrlMessage | CustomOfferMessage | PaymentRequestMessage;

export interface Message {
	senderId: string;
	createdAt: {
        seconds: number;
        nanoseconds: number;
    }
	viewers: string[];
	parts: Array<MessagePart>;
}

export interface Conversation {
    id: string,
    name: string,
    logo: string,
    lastMessage: string,
    participants?: string[]
}