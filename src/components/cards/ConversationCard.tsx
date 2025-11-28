import Link from "next/link"
import { useEffect, useState } from "react"
import { doc, onSnapshot, Timestamp } from "firebase/firestore"
import { firebaseAuth, fireStore } from "@/firebase/client"
import { useAuthState } from "react-firebase-hooks/auth"
import { UserOutlined } from "@ant-design/icons"
import { useWatchUser } from "@/helpers/hooks"
import { formatMessengerDate } from "@/helpers"
import { Avatar } from "antd"
import { Conversation } from "@/type"

export default function ConversationCard({
  conversation,
  group_id
}: {
  conversation: Conversation,
  group_id?: string
}) {
  const [lastMsg, setLastMsg] = useState<{ content: string, createdAt: Timestamp }>()
  const [user] = useAuthState(firebaseAuth)
  const otherUserId = conversation.participants?.filter((id) => id !== user?.uid)[0];
  const otherUserOnlineState = useWatchUser(otherUserId)

  useEffect(() => {
    if (user && conversation?.lastMessage) {
      const messageDocRef = doc(fireStore, conversation.lastMessage)
      const handleSnapShot = onSnapshot(messageDocRef, (docSnapshot) => {
        if (docSnapshot.exists()) {

          setLastMsg({
            content: docSnapshot.get('content'),
            createdAt: docSnapshot.get('createdAt')
          })
        }
      }, (error) => {
        console.error("Error listening to message:", error);
      })
      return () => handleSnapShot();
    }
  }, [user, conversation.lastMessage])

  return (
    <Link
      href={`/messenger/${conversation.id}`}
      className={`${group_id && group_id === conversation.id ? "bg-slate-200" : ""} block p-2 px-4 rounded-md border w-full text-black hover:text-black`}
    >
      <div className="flex justify-start items-center gap-3">
        {conversation.logo ? (
          <div 
            className={`
              bg-slate-400 rounded-md
              relative 
              before:absolute before:content[''] 
              before:w-3 before:h-3
              ${otherUserOnlineState?.state === 'online' ? "before:bg-[#22d3ee]" : "before:bg-gray-400"}
              before:bottom-0 before:rounded-full before:right-0 before:shadow-sm before:border
            `}
          >
            <Avatar 
              src={<UserOutlined />}
              size={40} 
            />
          </div>
        ) : (
          <div
            className={
              `border border-black rounded-full w-10 h-10 flex justify-center items-center 
                relative 
                before:absolute before:content[''] 
                before:w-3 before:h-3
                ${otherUserOnlineState?.state === 'online' ? "before:bg-[#22d3ee]" : "before:bg-gray-400"}
                before:bottom-0 before:rounded-full before:right-0 before:shadow-sm before:border`
            }
          >
            <UserOutlined className="text-xl" />
          </div>
        )}
        <div className="flex flex-col justify-center items-start w-full">
          <h4 className="text-sm font-bold">{conversation.name}</h4>
          <div className="w-full">
            {otherUserOnlineState?.typingOnGroup === conversation.id ?
              "Typing....."
              : (
                <>
                  {lastMsg ?(
                    <div className="flex justify-between items-center w-full">
                      {/* <span>{lastMsg.content.substring(0, 20)}</span> */}
                      <div className="text-[11px]">
                        {formatMessengerDate(lastMsg.createdAt)}
                      </div>
                    </div>
                  ): 
                    null
                  }
                </>
              )}
          </div>
        </div>
      </div>
    </Link>
  )
}
