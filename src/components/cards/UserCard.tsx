'use client'
import { firebaseAuth, fireStore } from "@/firebase/client";
import { User } from "@/type";
import { MessageOutlined } from "@ant-design/icons";
import { Card, Button } from "antd";
import { collection, query, where, getDocs } from "firebase/firestore"
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";

export default function UserCard({ user }: { user: User }) {
    const [creatingChat, setCreatingChat] = useState<string | null>(null);
    const { push } = useRouter();
    const [firebaUser] = useAuthState(firebaseAuth)
    
    const findExistingConversation = async (userIds: string[]) => {
        try {
            const groupsRef = collection(fireStore, 'groups');
            const q = query(
                groupsRef,
                where('participants', 'array-contains', userIds[0]),
            );

            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.find(doc => {
                const participants = doc.data().participants;
                return participants.length === 2 && participants.includes(userIds[1]);
            });
        } catch (error) {
            console.error('Error finding conversation:', error);
            return null;
        }
    };

    const handleCreateChat = async (otherUser: User) => {
        if (!firebaUser) return;
        try {
            setCreatingChat(otherUser.id);
            const existingConversation = await findExistingConversation([firebaUser.uid, otherUser.id]);
            if (existingConversation) {
                push(`/messenger/${existingConversation.id}`);
                return;
            }
            const response = await fetch('/api/create-chat-group', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    users: [firebaUser.uid, otherUser.id],
                    name: `Chat with ${otherUser.email} and ${firebaUser.email}`,
                    description: 'Direct message conversation',
                    logo: 'https://placeholder.com/150',
                }),
            });

            if (response.ok) {
                const { id } = await response.json();
                push(`/messenger/${id}`);
            }
        } catch (error) {
            console.error('Error creating chat:', error);
        } finally {
            setCreatingChat(null);
        }
    };
    return (
        <Card
            actions={[
                <Button
                    type="primary"
                    key="chat"
                    icon={<MessageOutlined />}
                    onClick={() => handleCreateChat(user)}
                    loading={creatingChat === user.id}
                >
                    {creatingChat === user.id ? 'Creating...' : 'Chat'}
                </Button>
            ]}
            style={{ textAlign: 'center' }}
        >
            <div className="text-base font-medium text-center">{user.email}</div>
        </Card>
    )
}
