'use client'
import { firebaseAuth, fireStore } from "@/firebase/client"
import { collection, query, where, orderBy, limit, getDocs, startAfter, QueryDocumentSnapshot, DocumentData } from "firebase/firestore"
import { useEffect, useRef, useState } from "react"
import { useAuthState } from "react-firebase-hooks/auth"
import ConversationCard from "./cards/ConversationCard"
import { useParams } from "next/navigation"
import { onSnapshot } from "firebase/firestore"
import { Conversation } from "@/type"

export default function ConversationList({ initialConversations }: { initialConversations: Array<Conversation>  }) {
    const [user] = useAuthState(firebaseAuth)
    const [conversations, setConversations] = useState<Array<Conversation>>(initialConversations)
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
    const targetRef = useRef<HTMLDivElement | null>(null)
    const params = useParams()

    useEffect(() => {
        if (!user) return

        const conversationsQuery = query(
            collection(fireStore, "groups"),
            where("participants", "array-contains", user.uid),
            orderBy("updatedAt", "desc"),
            limit(13)
        )

        const unsubscribe = onSnapshot(conversationsQuery, (snapshot) => {
            const lastVisibleDoc = snapshot.docs[snapshot.docs.length - 1]
            const updatedConversations: Array<Conversation> = snapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.get('name'),
                logo: doc.get('logo'),
                lastMessage: doc.get('lastMessage'),
                participants: doc.get('participants')
            }))
            setConversations(updatedConversations)
            setLastVisible(lastVisibleDoc)
        })

        return () => unsubscribe()
    }, [user])

    useEffect(() => {
        const currentTarget = targetRef.current;

        const loadMoreConversations = async () => {
            if (lastVisible && user) {
                const conversationsQuery = query(
                    collection(fireStore, "groups"),
                    where("participants", "array-contains", user.uid),
                    orderBy("updatedAt", "desc"),
                    limit(13),
                    startAfter(lastVisible)
                )
                const snapshot = await getDocs(conversationsQuery)
                const lastVisibleDoc = snapshot.docs[snapshot.docs.length - 1]
                const newConversations: Array<Conversation> = snapshot.docs.map(doc => ({
                    id: doc.id,
                    name: doc.get('name'),
                    logo: doc.get('logo'),
                    lastMessage: doc.get('lastMessage'),
                    participants: doc.get('participants')
                }))
                setConversations(prev => [...prev, ...newConversations])
                setLastVisible(lastVisibleDoc)
            }
        }

        const handleScroll = () => {
            const container = targetRef.current
            if (container && container.scrollTop + container.clientHeight >= container.scrollHeight - 5) {
                loadMoreConversations()
            }
        }

        if (currentTarget) {
            currentTarget.addEventListener('scroll', handleScroll)
        }

        return () => {
            if (currentTarget) {
                currentTarget.removeEventListener('scroll', handleScroll)
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lastVisible])

    return (
        <div className="flex flex-col justify-start items-start gap-3 h-full overflow-y-auto" ref={targetRef}>
            {conversations.map((conv, index) => (
                <ConversationCard
                    conversation={conv}
                    key={index}
                    group_id={params?.slug ? params?.slug[0] : undefined}
                />
            ))}
        </div>
    )
}
