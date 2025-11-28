'use client'
import { PoweroffOutlined } from "@ant-design/icons"
import { Button } from "antd"
import { signOut, useSession } from "next-auth/react"
import { firebaseAuth } from "@/firebase/client";
import { signOut as firebaseSignOut, signInWithCustomToken } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";

export default function SignOut() {
    const { data: session } = useSession()
    const { push } = useRouter()
    const { status } = useSession()
    const [user, loading, error] = useAuthState(firebaseAuth)

    useEffect(() => {
        if (status === 'authenticated') {
            if (!user && !loading) {
                fetch('/api/firebase/auth', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }).then(res => res.json()).then((data: { token: string }) => {
                    signInWithCustomToken(firebaseAuth, data.token).then((userC) => {
                        console.log("created user", userC)
                    })
                })
            } else {
                console.log("logged in user", user, loading, error)
            }
        }
    }, [error, loading, status, user])

    return (
        <div className="flex justify-center items-center">
            <div className=" mr-4 text-xl font-medium">
                {session?.user?.email}
            </div>
            <Button
                type="primary"
                danger
                size="middle"
                icon={<PoweroffOutlined />}
                onClick={async () => { await signOut(); await firebaseSignOut(firebaseAuth); await push('/') }}
            >
                Sign Out
            </Button>
        </div>
    )
}
