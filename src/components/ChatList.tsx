'use client'
import { firebaseAuth, fireStore } from '@/firebase/client'
import { formatMessengerDate } from '@/helpers'
import { useWatchUser } from '@/helpers/hooks'
import { Message } from '@/type'
import { UserOutlined } from '@ant-design/icons'
import { Divider } from 'antd'
import { collection, doc, DocumentData, endBefore, getDoc, getDocs, limit, onSnapshot, orderBy, query, QueryDocumentSnapshot, startAfter, Timestamp } from 'firebase/firestore'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import MessagePart from './MessagePart'

export default function ChatList({ groupId }: { groupId: string }) {
    const [newSingleMsgAdded, setNewSingleMsgAdded] = useState<boolean>(false)
    const [messages, setMessages] = useState<Array<{
        id: string,
        createdAt: Message['createdAt'],
        sender: Message['senderId'],
        parts: Message['parts'],
    }>>([])
    const [participants, setParticipants] = useState<string[]>([])
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
    const [user] = useAuthState(firebaseAuth)
    const dummy = useRef<HTMLDivElement | null>(null)

    const messagesRef = collection(fireStore, `groups/${groupId}/messages`)

    useEffect(() => {
        const fetchParticipants = async () => {
            const groupDocRef = doc(fireStore, 'groups', groupId)
            const groupDoc = await getDoc(groupDocRef)
            if (groupDoc.exists()) {
                const participantsData = groupDoc.get('participants') as string[]
                setParticipants(participantsData)
            }
        }
        fetchParticipants()
    }, [groupId])

    useEffect(() => {
        const LoadInitialMessages = async () => {
            if (!user) return
            const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(15))
            const querySnapshot = await getDocs(messagesQuery)
            const lastVisibleDoc = querySnapshot.docs[querySnapshot.docs.length - 1]
            const initialMessages = querySnapshot.docs.map(
                doc => ({
                    id: doc.id,
                    sender: doc.get('senderId'),
                    parts: doc.get('parts'),
                    createdAt: doc.get('createdAt')
                })
            )
            console.log("initialMessages", initialMessages);

            setMessages(initialMessages.reverse())
            setLastVisible(lastVisibleDoc)
        }
        if (!messages.length) LoadInitialMessages()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messages.length, user])

    const otherUserId = participants.find((id) => id !== user?.uid)
    const otherUserOnlineState = useWatchUser(otherUserId)

    useEffect(() => {
        let q = query(messagesRef, orderBy('createdAt', 'desc'), limit(1))
        if (lastVisible) {
            q = query(messagesRef, orderBy('createdAt', 'desc'), limit(1), endBefore(lastVisible))
        }

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const newMessages = querySnapshot.docs.map(doc => {
                const createdAt = doc.get('createdAt')
                return {
                    id: doc.id,
                    sender: doc.get('senderId'),
                    parts: doc.get('parts'),
                    createdAt: createdAt || new Timestamp(Math.floor(Date.now() / 1000), 0)
                }
            })

            setMessages(prevMessages => {
                const msgExist = prevMessages.find((msg) => msg.id === newMessages[0]?.id)
                if (msgExist) return prevMessages
                return [...prevMessages, ...newMessages]
            })
            setNewSingleMsgAdded(true)
        })

        return () => unsubscribe()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (dummy.current) {
            if (newSingleMsgAdded || otherUserOnlineState?.typingOnGroup) {
                dummy.current.scrollIntoView({ behavior: 'smooth' })
                setNewSingleMsgAdded(false)
            }
        }
    }, [newSingleMsgAdded, otherUserOnlineState?.typingOnGroup])

    const targetRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const currentTarget = targetRef.current;
        const loadMoreMessages = async () => {
            if (lastVisible) {
                const date = new Date()
                date.setTime(1725263000 * 1000)
                const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'), limit(15), startAfter(lastVisible))
                const querySnapshot = await getDocs(messagesQuery)
                const lastVisibleDoc = querySnapshot.docs[querySnapshot.docs.length - 1]
                const newMessages = querySnapshot.docs.map(
                    doc => ({
                        id: doc.id,
                        sender: doc.get('senderId'),
                        parts: doc.get('parts'),
                        createdAt: doc.get('createdAt')
                    })
                )

                setMessages(prevMessages => [...newMessages.reverse(), ...prevMessages])
                setLastVisible(lastVisibleDoc)
            }
        }
        if (currentTarget) {
            currentTarget.scrollTop = currentTarget.scrollHeight;
        }

        const handleScroll = () => {
            if (currentTarget && currentTarget.scrollTop === 0) {
                loadMoreMessages()
            }
        };

        if (currentTarget) {
            currentTarget.addEventListener('scroll', handleScroll);
        }

        return () => {
            if (currentTarget) {
                currentTarget.removeEventListener('scroll', handleScroll);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lastVisible]);

    return (
        <div className='w-full h-full overflow-y-auto chat-box' ref={targetRef}>
            {messages.map((msg, index) => {
                const lastMessageDate = index > 0 ? messages[index - 1].createdAt : null
                const formattedDate = formatMessengerDate(
                    msg.createdAt instanceof Timestamp ?
                        msg.createdAt :
                        new Timestamp(
                            (msg.createdAt as any).seconds || 0,
                            (msg.createdAt as any).nanoseconds || 0
                        ),
                    lastMessageDate instanceof Timestamp ?
                        lastMessageDate :
                        lastMessageDate ?
                            new Timestamp(
                                (lastMessageDate as any).seconds || 0,
                                (lastMessageDate as any).nanoseconds || 0
                            ) :
                            null
                )

                const nextMessage = messages[index + 1]
                const isSameSender = nextMessage?.sender === msg.sender
                const isSameMinute = nextMessage && nextMessage.createdAt && msg.createdAt
                    ? new Date((nextMessage.createdAt as any).seconds * 1000).getMinutes() ===
                    new Date((msg.createdAt as any).seconds * 1000).getMinutes()
                    : false
                const showAvatar = !isSameSender || !isSameMinute

                return (
                    <div key={msg.id}>
                        {formattedDate && (
                            <Divider>
                                <div className='text-center text-gray-500 text-xs py-1'>
                                    {formattedDate}
                                </div>
                            </Divider>
                        )}

                        <div className={`flex ${msg.sender === user?.uid ? "justify-end" : "justify-start"} items-center px-6 relative`}>
                            {showAvatar && (msg.sender !== user?.uid ? (
                                <div className='absolute left-0.5 bottom-2'>
                                    {
                                        user?.photoURL ? (
                                            <Image
                                                src={user.photoURL}
                                                alt='User'
                                                width={18}
                                                height={18}
                                                className="rounded-full border"
                                            />
                                        ) : (
                                            <UserOutlined size={12} className="border-2 rounded-full" />
                                        )
                                    }
                                </div>
                            ) : null)}

                            <div
                                className={`
                                ${msg.sender === user?.uid ?
                                        "bg-blue-500 rounded-br-lg rounded-bl-lg rounded-tl-lg text-white animate-slideIn"
                                        :
                                        "bg-gray-200 rounded-bl-lg rounded-br-lg rounded-tr-lg text-black animate-slideIn"
                                    } 
                                max-w-xs shadow-md p-2.5
                                whitespace-pre-line font-normal mb-3
                            `}
                            >
                                {msg.parts?.map((part, index) => (
                                    <div 
                                        key={index} 
                                        className={`
                                            ${index > 0 ? 'mt-2 pt-2 border-t border-opacity-20' : ''}
                                            ${msg.sender === user?.uid ? 'border-white' : 'border-black'}
                                        `}
                                    >
                                        <MessagePart messagePart={part} />
                                    </div>
                                ))}
                            </div>

                            {showAvatar && (msg.sender === user?.uid ? (
                                <div className='absolute right-0.5 bottom-2'>
                                    {
                                        user?.photoURL ? (
                                            <Image
                                                src={user.photoURL}
                                                alt='User'
                                                width={18}
                                                height={18}
                                                className="rounded-full border"
                                            />
                                        ) : (
                                            <UserOutlined size={12} className="border-2 rounded-full" />
                                        )
                                    }
                                </div>
                            ) : null)}
                        </div>
                    </div>
                )
            })}
            {otherUserOnlineState?.typingOnGroup === groupId && (
                <div className='flex justify-start items-end mt-4 px-3'>
                    <div className='text-left flex justify-start items-center gap-x-0.5'>
                        <div className='animate-bounce1 w-2 h-2 bg-[#25b0d6] rounded-md'></div>
                        <div className='animate-bounce2 w-2 h-2 bg-[#25b0d6] rounded-md'></div>
                        <div className='animate-bounce3 w-2 h-2 bg-[#25b0d6] rounded-md'></div>
                    </div>
                </div>
            )}
            <div ref={dummy}></div>
        </div>
    )
}