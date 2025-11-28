import ClientProviders from "@/components/Providers/ClientProviders"
import "./globals.css"
import { AntdRegistry } from "@ant-design/nextjs-registry"
import { Layout } from "antd"
import { Content } from "antd/es/layout/layout"
import Sidebar from "@/components/Sidebar"

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
        <ClientProviders>
          <AntdRegistry>
            <Layout style={{ height: '100dvh', padding: "10px", overflow: 'hidden' }}>
              <Sidebar />
              <Content
                style={{ width: "75%", minHeight: "calc(100dvh - 20px)", padding: "10px" }}
              >
                {children}
              </Content>
            </Layout>
          </AntdRegistry>
        </ClientProviders>
      </body>
    </html>
  )
}
