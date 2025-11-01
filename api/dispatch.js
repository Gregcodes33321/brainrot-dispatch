import fetch from "node-fetch";

const WEBHOOK_URL = "https://discord.com/api/webhooks/1433981243610890281/dH463iHe8cArE9uuzaQxa3K57cPDAZjaKsBTdswwD5EeCcjzwFHZfXp2bb5YooA9zUSg";

let lastTimestamp = 0;

export default async function handler(req, res) {
  try {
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

    const description = newEntries.map((entry, i) => {
      return `**${i + 1}. ${entry.brainrotName}** (${entry.rarity})\n📍 Base: ${entry.base}\n🆔 Job ID: ${entry.jobId || "N/A"}`;
    }).join("\n\n");

    const embed = {
      title: "🧠 Brainrot Dispatch",
      description,
      color: 0xff0000, // red
      timestamp: new Date().toISOString()
    };

    const payload = { embeds: [embed] };

    const webhookRes = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!webhookRes.ok) {
      const errorText = await webhookRes.text();
      throw new Error(`Discord webhook failed: ${errorText}`);
    }

    return res.status(200).send(`✅ Sent ${newEntries.length} entries.`);
  } catch (err) {
    console.error("❌ Dispatch error:", err.message);
    return res.status(500).send("Dispatch failed.");
  }
}
