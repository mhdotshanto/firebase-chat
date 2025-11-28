import { auth } from "@/auth";
import SignIn from "@/components/actions/SignIn";
import SignOut from "@/components/actions/SignOut";
import UserCard from "@/components/cards/UserCard";
import { firebaseAdmin } from "@/firebase/admin";
import { User } from "@/type";
import { Col, Row } from "antd";

export async function fetchUsers(currentUserEmail?: string) {
  if (!currentUserEmail) return []
  try {
    const usersSnapshot = await firebaseAdmin
      .firestore()
      .collection('users')
      .where('email', '!=', currentUserEmail)
      .orderBy('email')
      .limit(20)
      .get();

    const users = usersSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}
export default async function Home() {
  const session = await auth();
  const users = (await fetchUsers(session?.user?.email ?? undefined)) as User[]
  console.log("users", users);
  
  return (
    session?.user ? (
      <div className="flex flex-col justify-center items-center gap-4 h-full w-full">
        <SignOut />
        <Row gutter={[16, 16]} className="w-full">
          {users.map((user) => (
            <Col span={12} key={user.id}>
              <UserCard user={user}/>
            </Col>
          ))}
        </Row>
      </div>
    ) : (
      <SignIn />
    )
  );
}
