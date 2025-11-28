'use client'

import { firebaseAuth, fireStore } from "@/firebase/client"
import { useWatchUser } from "@/helpers/hooks"
import { Conversation } from "@/type"
import {   PhoneOutlined, UserOutlined, VideoCameraOutlined } from "@ant-design/icons"
import { Button } from "antd"
import { doc, getDoc } from "firebase/firestore"
import { useEffect, useState } from "react"
import { useAuthState } from "react-firebase-hooks/auth"

export default function GroupDetailsBar({ groupId }: { groupId: string }) {
    const [conversation, setConversation] = useState<Conversation>()
    const [participants, setParticipants] = useState<string[]>([])
    const [user] = useAuthState(firebaseAuth)
    useEffect(() => {
        const getGroupDetails = async () => {
            const groupDocRef = doc(fireStore, 'groups', groupId)
            const groupDoc = await getDoc(groupDocRef)
            if (groupDoc.exists()) {
                setConversation({
                    id: groupDoc.id,
                    name: groupDoc.get('name'),
                    logo: groupDoc.get('logo'),
                    lastMessage: groupDoc.get('lastMessage'),
                })
                const participantsData = groupDoc.get('participants') as string[]
                setParticipants(participantsData)
            }
        }
        getGroupDetails()
    }, [groupId])


    const otherUserId = participants.find((id) => id !== user?.uid)
    const otherUserOnlineState = useWatchUser(otherUserId)

    return (
        <div className="flex justify-between items-center p-3">
            <div>
                {conversation ? (
                    <div className="flex justify-start items-center gap-3">
                        {conversation.logo ? (
                            <></>
                        ) : (
                            <div
                                className={
                                    `border border-black rounded-full w-10 h-10 flex justify-center items-center relative 
                                    before:absolute before:content[''] 
                                    before:w-3 before:h-3
                                    ${otherUserOnlineState?.state === 'online' ? "before:bg-[#22d3ee]" : "before:bg-gray-400"}
                                    before:bottom-0 before:rounded-full before:right-0 before:shadow-sm before:border`
                                }
                            >
                                <UserOutlined className="text-xl" />
                            </div>
                        )}
                        <div className="flex flex-col justify-between items-start">
                            <h3 className="text-sm font-bold">{conversation.name}</h3>
                            <p>{}</p>
                        </div>
                    </div>
                ) : null}
            </div>
            <div className="flex justify-center items-center gap-2">
                <Button
                    type="text"
                    icon={
                        <PhoneOutlined className="text-2xl" />
                    }
                    size="large"
                />
                <Button
                    type="text"
                    icon={
                        <VideoCameraOutlined className="text-2xl" />
                    }
                    size="large"
                />
            </div>
        </div>
    )
}
