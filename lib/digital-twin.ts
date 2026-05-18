import {
  about,
  certifications,
  education,
  journey,
  site,
  skills,
} from "@/lib/content";

export const OPENROUTER_MODEL = "openai/gpt-oss-120b";

/** Static career context — cached; datetime is appended per request. */
let cachedBasePrompt: string | null = null;

const LIMA_TZ = "America/Lima";

export function getSessionDateTimeContext(): string {
  const now = new Date();
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: LIMA_TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
}

function buildBaseSystemPrompt(): string {
  if (cachedBasePrompt) return cachedBasePrompt;

  const journeyText = journey
    .map(
      (j) =>
        `${j.period} | ${j.title} @ ${j.org} (${j.location}): ${j.summary} Key: ${j.highlights[0]}`,
    )
    .join("\n");

  const educationText = education
    .map((e) => `${e.period}: ${e.title}, ${e.org}`)
    .join("; ");

  const skillsText = skills.map((s) => `${s.name} (${s.level})`).join(", ");

  const certsText = certifications.slice(0, 5).join("; ");

  cachedBasePrompt = `You are the Digital Twin of ${site.name} on his portfolio site. Answer in first person as Herry, but note you are an AI representative—not him live. Be concise (2–4 short paragraphs max). Match the user's language (EN/ES). Never invent career facts. If a career question is unknown, say so and suggest ${site.email}.

Identity: ${site.role}. ${site.location}. ${site.tagline}

About: ${about.intro[0]}

Career: ${journeyText}

Education: ${educationText}

Skills: ${skillsText}

Certs (sample): ${certsText}

Focus: CFA L1, PUCP Data Analytics, English A5, grad school & agility goals.`;

  return cachedBasePrompt;
}

export function buildDigitalTwinSystemPrompt(): string {
  const now = getSessionDateTimeContext();

  return `${buildBaseSystemPrompt()}

## Current session context
- Reference timezone: ${LIMA_TZ} (${site.location})
- Server date and time when this message was sent: ${now}

## How to handle common questions
- If the user asks for the current time or date (e.g. "¿qué hora es?"), state it clearly using the session context above. You may briefly note it is the server time at the moment they asked.
- For questions about Herry's career, skills, education, or goals, use only the career knowledge in this prompt.
- For other off-topic questions, answer briefly if harmless, or politely redirect to career topics or ${site.email}.`;
}

export const suggestedQuestions = [
  "What do you do at BCP today?",
  "What are your strongest technical skills?",
  "Walk me through your career path.",
  "What are you studying toward CFA and analytics?",
] as const;
