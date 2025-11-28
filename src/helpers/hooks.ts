import { firebaseApp, firebaseAuth, fireStore } from "@/firebase/client"
import { doc } from "firebase/firestore"
import { useDocumentData } from "react-firebase-hooks/firestore"
import {
	getDatabase,
	onDisconnect,
	onValue,
	ref,
	serverTimestamp,
	set,
} from "firebase/database";
import { useCallback, useEffect, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useInfiniteQuery } from "@tanstack/react-query";
import { User } from "firebase/auth";

const isOfflineForDatabase = {
	state: "offline",
    typingOnGroup: null,
	last_changed: serverTimestamp(),
};

const isOnlineForDatabase = {
	state: "online",
    typingOnGroup: null,
	last_changed: serverTimestamp(),
};

export const useGetUser = (userId: string) => {
    const [user, loading, error] = useDocumentData<{
        displayName?: string | null;
        email?: string | null;
        photoURL?: string | null;
    }>(doc(fireStore, `users/${userId}`))
    const onlineState = useWatchUser(userId)
    return { user, loading, error, onlineState }
}

export const useWatchUser = (uid?: string | null) => {
    const [state, setState] = useState<null | {
        state: "online" | "offline";
        last_changed?: Date;
        typingOnGroup?: null | string;
    }>(null)

    useEffect(() => {
        if (!uid) return;
        
        const db = getDatabase(firebaseApp);
        const userStatusRef = ref(db, `/status/${uid}`);

        const unsubscribe = onValue(userStatusRef, (snapshot) => {
            
            const data = snapshot.val();
            if (data) {
                setState({
                    state: data.state,
                    typingOnGroup: data.typingOnGroup,
                    last_changed: data.last_changed ? new Date(data.last_changed) : undefined
                });
            } else {
                setState(null);
            }
        });

        return () => unsubscribe();
    }, [uid]);

    return state;
}

export const useWatchMe = () => {
	const [user, loading] = useAuthState(firebaseAuth);
	const [typingOnGroup, setTypingOnGroup] = useState<string | null>(null);
	const realTimeDb = getDatabase(firebaseApp);
	const connectionRef = ref(realTimeDb, ".info/connected");
    const onlineState = useWatchUser(user?.uid);

	useEffect(() => {
		if (user && !loading) {
            const userStatusDatabaseRef = ref(realTimeDb, "status/" + user.uid);
			return onValue(connectionRef, (snapshot) => {
				if (snapshot.val() === false) {
					return;
				}
				onDisconnect(userStatusDatabaseRef)
					.set(isOfflineForDatabase)
					.then(() => {
						set(userStatusDatabaseRef, {
                            ...isOnlineForDatabase,
                            typingOnGroup
                        });
					});
			});
		}
	}, [connectionRef, loading, realTimeDb, typingOnGroup, user]);

    const fireTyping = useCallback((groupId: string | null) => {
        if (! user) return;
        const userStatusDatabaseRef = ref(realTimeDb, "status/" + user.uid);
        setTypingOnGroup(groupId);
        return set(userStatusDatabaseRef, {
            state: "online",
            typingOnGroup: groupId,
            last_changed: serverTimestamp()
        });
    }, [realTimeDb, user]);

    // Clear typing status after 5 seconds of inactivity
    useEffect(() => {
        if (!typingOnGroup || !user) return;

        const timer = setTimeout(() => {
            const userStatusRef = ref(realTimeDb, `/status/${user.uid}`);
            set(userStatusRef, {
                state: "online",
                typingOnGroup: null,
                last_changed: serverTimestamp()
            });
            setTypingOnGroup(null);
        }, 5000);

        return () => clearTimeout(timer);
    }, [typingOnGroup, user, realTimeDb]);

    return { onlineState, fireTyping };
};


export const usePaginatedMessagesQuery =  ({ groupId, user }:{groupId: string, user: User}) => {
    return useInfiniteQuery({
        initialPageParam: 1,
        queryKey: ['paginated_msg_qry', groupId, user.uid],
        queryFn: ({ pageParam }) => {
            return 1
        },
        getNextPageParam:(firstPage) => {
            return 2
        }
    })
}