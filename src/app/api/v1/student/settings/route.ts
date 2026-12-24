import { authed, readBody } from "@/server/http";
import { getSettings, saveSettings, settingsSchema } from "@/server/settings";

export const GET = authed((user) => getSettings(user.id));
export const PATCH = authed(async (user, _params, req) => saveSettings(user.id, await readBody(req, settingsSchema)));
