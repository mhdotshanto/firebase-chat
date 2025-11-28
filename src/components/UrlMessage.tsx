import { UrlMessage as UrlMessageType } from '@/type';
import { LinkOutlined } from '@ant-design/icons';

export default function UrlMessage({ messagePart }: { messagePart: UrlMessageType; }) {
    return (
        <div className="flex items-center gap-2 border rounded-lg p-2 bg-white">
            {messagePart.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={messagePart.image}
                    alt={messagePart.title || 'Preview'}
                    className="w-16 h-16 object-cover rounded"
                />
            )}
            <div className="flex-1 overflow-hidden">
                <a 
                    href={messagePart.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center gap-1 text-blue-500 hover:text-blue-600"
                >
                    <LinkOutlined />
                    <span className="text-sm truncate">{messagePart.url}</span>
                </a>
                {messagePart.title && (
                    <p className="font-medium text-sm truncate mt-1 text-black">
                        {messagePart.title}
                    </p>
                )}
                {messagePart.description && (
                    <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                        {messagePart.description}
                    </p>
                )}
            </div>
        </div>
    );
}