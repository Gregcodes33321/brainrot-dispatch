import fetch from "node-fetch";

const WEBHOOK_URL = "https://discord.com/api/webhooks/1433981243610890281/dH463iHe8cArE9uuzaQxa3K57cPDAZjaKsBTdswwD5EeCcjzwFHZfXp2bb5YooA9zUSg";

let lastTimestamp = 0;

export default async function handler(req, res) {
  const response = await fetch("https://brain-pro.vercel.app/all");
  const data = await response.json();

  if (!Array.isArray(data) || data.length === 0) {
    return res.status(200).send("No entries found.");
  }

  const newEntries = data.filter(e => new Date(e.timestamp).getTime() > lastTimestamp);

  if (newEntries.length === 0) {
    return res.status(200).send("No new entries.");
  }

  lastTimestamp = Math.max(...newEntries.map(e => new Date(e.timestamp).getTime()));

  for (const entry of newEntries) {
    const value = typeof entry.value === "number" ? `$${entry.value}` : "—";
    const message = `🧠 **${entry.brainrotName}** (${entry.rarity})\n💰 Value: ${value}\n📍 Base: ${entry.base}\n🆔 Job ID: ${entry.jobId || "N/A"}`;

    await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: message }),
    });
  }

  return res.status(200).send(`Sent ${newEntries.length} entries.`);
}
