const token = process.env.REVALIDATE_TOKEN;
const endpoint = process.env.REVALIDATE_ENDPOINT || "http://localhost:3000/api/revalidate";
const mode = process.argv[2] || "all";
const slug = process.argv[3];

if (!token) {
  console.error("Missing REVALIDATE_TOKEN. Please set it in environment variables.");
  process.exit(1);
}

if (mode === "one" && !slug) {
  console.error('Usage: npm run revalidate:one -- "<slug>"');
  process.exit(1);
}

const body = mode === "one" ? { slug } : {};

const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-revalidate-token": token,
  },
  body: JSON.stringify(body),
});

const text = await response.text();

if (!response.ok) {
  console.error(`Revalidate failed: ${response.status} ${response.statusText}`);
  console.error(text);
  process.exit(1);
}

console.log(`Revalidate success (${mode})`);
console.log(text);
