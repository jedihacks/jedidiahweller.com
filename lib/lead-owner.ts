import { getChatGPTUser } from "@/app/chatgpt-auth";

export async function ownerAccess() {
  const user = await getChatGPTUser();
  if (!user) return "anonymous";
  const owner = process.env.SITE_OWNER_EMAIL;
  return owner && user.email.toLowerCase() === owner.toLowerCase()
    ? "owner"
    : "denied";
}
