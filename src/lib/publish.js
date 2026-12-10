import { getDestination } from "../data/travel";

export const SITE_URL =
  typeof window !== "undefined" ? window.location.origin : "https://wandora.tour";

/**
 * Turn a studio post into the text that goes to the Telegram channel.
 * Plain text with emoji — works both in Bot API messages and manual shares.
 */
export function channelMessage(post) {
  const destination = post.destination ? getDestination(post.destination) : null;
  const lines = [post.title.trim(), "", post.body.trim()];

  if (destination) {
    lines.push("", `📍 ${destination.city}, ${destination.country}`);
  }
  if (post.destination) {
    lines.push(`🔗 ${SITE_URL}/destinations/${post.destination}`);
  }
  const tags = ["#WandoraTour"];
  if (post.tag) tags.push(`#${post.tag.replace(/[^\p{L}\p{N}]+/gu, "")}`);
  lines.push("", tags.join(" "));

  return lines.join("\n");
}

export function shareUrl(text) {
  return `https://t.me/share/url?url=${encodeURIComponent(SITE_URL)}&text=${encodeURIComponent(text)}`;
}

/**
 * Real publication goes through a small server that holds the bot token:
 * POST {endpoint} { text, photoUrl, channel }
 * Set VITE_TELEGRAM_ENDPOINT at build time (see README).
 */
export async function sendToChannel({ post, channel }) {
  const endpoint = import.meta.env.VITE_TELEGRAM_ENDPOINT;
  const text = channelMessage(post);

  if (!endpoint) {
    return { ok: false, reason: "not-configured", text };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel,
        text,
        photoUrl: post.image ? new URL(post.image, SITE_URL).toString() : undefined,
        siteUrl: post.destination ? `${SITE_URL}/destinations/${post.destination}` : SITE_URL,
      }),
    });
    if (!response.ok) return { ok: false, reason: `http-${response.status}`, text };
    return { ok: true, text };
  } catch (error) {
    return { ok: false, reason: "network", text };
  }
}
