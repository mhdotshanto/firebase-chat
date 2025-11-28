import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { NextAuthConfig } from "next-auth";
import { prisma } from "./server/prisma";

export default {
	providers: [
		Google({
			clientId: process.env.GOOGLE_CLIENT_ID!,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
		}),
		Credentials({
			credentials: {
				email: { label: "Email", type: "email", placeholder: "Email" },
			},
			async authorize(credentials) {
				if (!credentials.email) {
					return null;
				}
				let user = await prisma.user.findUnique({
					where: {
						email: String(credentials.email),
					}
				})
				if (! user) {
					const email = String(credentials.email).toLowerCase()
					user = await prisma.user.create({
						data: {
							email: email,
							name: email.split("@")[0],
						}
					})
				}
				return user;
			},
		})
	]
} satisfies NextAuthConfig;
