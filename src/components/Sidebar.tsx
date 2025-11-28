import Sider from "antd/es/layout/Sider";
import ConversationList from "./ConversationList";
import { Conversation } from "@/type";
import { auth } from "@/auth";
import { firebaseAdmin } from "@/firebase/admin";

async function getInitialConversations(): Promise<Array<Conversation>> {
    const session = await auth();
    if (!session?.user?.id) return [];
  
    try {
      const snapshot = await firebaseAdmin
        .firestore()
        .collection("groups")
        .where("participants", "array-contains", session.user.id)
        .orderBy("updatedAt", "desc")
        .limit(13)
        .get();
  
      return snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.get('name'),
        logo: doc.get('logo'),
        lastMessage: doc.get('lastMessage'),
        participants: doc.get('participants')
      }));
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  }

export default async function Sidebar() {
    const initialConversations = await getInitialConversations();
    return (
        <Sider
            width="25%"
            style={{ backgroundColor: 'transparent', minHeight: "calc(100dvh - 20px)", position: 'relative' }}
            className="border rounded-md p-3 shadow-md"
        >
            <ConversationList initialConversations={initialConversations}/>
        </Sider>
    )
}
