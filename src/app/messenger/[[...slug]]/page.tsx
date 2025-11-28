import ChatInput from "@/components/ChatInput"
import ChatList from "@/components/ChatList"
import GroupDetailsBar from "@/components/GroupDetailsBar"
import { firebaseAdmin } from "@/firebase/admin";
import { auth } from "@/auth";

async function getInitialMessages(groupId: string) {
    const session = await auth();
    if (!session?.user?.id) return [];

    try {
        const messagesSnapshot = await firebaseAdmin
            .firestore()
            .collection(`groups/${groupId}/messages`)
            .orderBy('createdAt', 'desc')
            .limit(15)
            .get();

        const messages = messagesSnapshot.docs.map(doc => {
            const timestamp = doc.get('createdAt');
            return {
                id: doc.id,
                sender: doc.get('sender'),
                text: doc.get('content'),
                createdAt: {
                    seconds: timestamp.seconds,
                    nanoseconds: timestamp.nanoseconds
                }
            };
        });

        return messages.reverse();
    } catch (error) {
        console.error('Error fetching initial messages:', error);
        return [];
    }
}

export default async function page({
	params,
}: {
	params: { slug?: string[] }
}) {
	const initialMessages = await getInitialMessages(params.slug?.[0] || '');
	return (
		params.slug?.[0] && (
			<div className="h-full border p-4 flex flex-col justify-end items-end rounded-md shadow-sm relative">
				<div className="bg-white w-full absolute top-0 left-0 border z-20 rounded-b-md">
					<GroupDetailsBar groupId={params.slug[0]}/>
				</div>
				<ChatList groupId={params.slug[0]}/>
				<ChatInput groupId={params.slug[0]} />
			</div>
		)
	)
}
