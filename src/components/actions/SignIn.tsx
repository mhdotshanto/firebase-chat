'use client'
import { LoginOutlined } from "@ant-design/icons"
import { Button, Input } from "antd"
import { useState } from "react"

export default function SignIn() {
  const [email, setEmail] = useState('')
  return (
    <div className="flex items-center justify-center gap-2 w-full h-full">
      <Input
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        size="middle"
        style={{ width: '400px' }}
      />
      <Button
        type="primary"
        size="middle"
        icon={<LoginOutlined />}
        href={`/api/auto-login?email=${email}`}
      >
        Sign In
      </Button>
    </div>
  )
}
