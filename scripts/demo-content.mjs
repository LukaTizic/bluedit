// Sample profiles, questions and answers. Everything here is fictional and is
// shown with a "Demo" label. Remove it with: npm run seed -- --remove

const code = (lang, text) => "```" + lang + "\n" + text.trim() + "\n```";

export const users = [
  { key: "mila", name: "Mila Horvat", username: "demo_mila", location: "Zagreb", focus: "Frontend development with React and TypeScript." },
  { key: "tomasz", name: "Tomasz Wilk", username: "demo_tomasz", location: "Kraków", focus: "Backend services in Node.js, mostly around MongoDB." },
  { key: "amara", name: "Amara Osei", username: "demo_amara", location: "Accra", focus: "Python, data pipelines and the occasional Django app." },
  { key: "jonas", name: "Jonas Lindqvist", username: "demo_jonas", location: "Malmö", focus: "Docker, CI and keeping deployments boring." },
  { key: "priya", name: "Priya Raman", username: "demo_priya", location: "Chennai", focus: "Full-stack work with Next.js and PostgreSQL." },
  { key: "luca", name: "Luca Ferri", username: "demo_luca", location: "Bologna", focus: "CSS, accessibility and design systems." },
  { key: "sofia", name: "Sofia Petrović", username: "demo_sofia", location: "Novi Sad", focus: "Learning web development, one bug at a time." },
  { key: "daniel", name: "Daniel Okafor", username: "demo_daniel", location: "Lagos", focus: "SQL, performance and database design." },
];

// hoursAgo: when it was posted. up/down: who voted.
export const questions = [
  {
    author: "sofia", hoursAgo: 5, tags: ["react", "javascript"],
    title: "Why does my useEffect run twice when the component loads?",
    content: `I fetch a list of products when the page opens, but I see **two** requests in the network tab:

${code("jsx", `
useEffect(() => {
  console.log("loading products");
  fetch("/api/products")
    .then((res) => res.json())
    .then(setProducts);
}, []);
`)}

The dependency array is empty, so I expected it to run once. It only happens on my machine, not on the deployed site. What am I missing?`,
    up: ["mila", "priya", "luca", "tomasz"],
    answers: [
      {
        author: "mila", hoursAgo: 4,
        content: `That is React's Strict Mode. In development it mounts every component, unmounts it and mounts it again, to reveal effects that don't clean up after themselves. Production builds don't do this, which is why you only see it locally.

You don't need to turn it off. Give the effect a cleanup instead, so that a request that is no longer needed gets cancelled:

${code("jsx", `
useEffect(() => {
  const controller = new AbortController();

  fetch("/api/products", { signal: controller.signal })
    .then((res) => res.json())
    .then(setProducts)
    .catch((error) => {
      if (error.name !== "AbortError") throw error;
    });

  return () => controller.abort();
}, []);
`)}

You will still see two requests in development, but the first one is cancelled. The same cleanup also protects you when a user leaves the page before the request finishes.`,
        up: ["sofia", "priya", "luca", "tomasz", "jonas"],
      },
      {
        author: "priya", hoursAgo: 3,
        content: `Mila's explanation is right. One addition: if this is a Next.js app, you can often skip the effect completely and load the products in a server component. Then there is no loading state and no double request to think about.`,
        up: ["mila", "sofia"],
      },
    ],
  },
  {
    author: "priya", hoursAgo: 11, tags: ["nextjs", "react"],
    title: "When should I add \"use client\" in the Next.js App Router?",
    content: `I keep adding \`"use client"\` to files until the errors go away, and I suspect that by now most of my app is client-side.

Is there a simple rule for deciding which components need it? And does everything I import into a client component become a client component too?`,
    up: ["sofia", "mila", "tomasz"],
    answers: [
      {
        author: "mila", hoursAgo: 9,
        content: `Add it only when the component needs something that exists in the browser:

- state or effects (\`useState\`, \`useEffect\`, \`useReducer\`)
- event handlers such as \`onClick\`
- browser APIs such as \`window\` or \`localStorage\`

And yes, everything a client component **imports** ends up in the client bundle. What you pass in as \`children\` does not, and that is the trick for keeping things on the server:

${code("tsx", `
// Sidebar.tsx has "use client" because it can be collapsed.
// UserStats stays a server component.
<Sidebar>
  <UserStats />
</Sidebar>
`)}

So push the directive down to the smallest interactive piece, for example the like button and not the whole article.`,
        up: ["priya", "sofia", "luca", "jonas"],
      },
    ],
  },
  {
    author: "daniel", hoursAgo: 20, tags: ["postgresql", "sql"],
    title: "PostgreSQL ignores my index on a timestamp column",
    content: `The table has about 4 million rows and an index on \`created_at\`, but this query does a sequential scan:

${code("sql", `
SELECT * FROM orders
WHERE DATE(created_at) = '2026-12-01';
`)}

\`EXPLAIN\` confirms that the index is not used. Do I have to rebuild it?`,
    up: ["tomasz", "amara", "priya"],
    answers: [
      {
        author: "tomasz", hoursAgo: 18,
        content: `The index is fine. It stores the values of \`created_at\`, but the query asks for \`DATE(created_at)\`, which is a different value. PostgreSQL would have to calculate it for every row.

Compare the plain column with a range instead:

${code("sql", `
SELECT * FROM orders
WHERE created_at >= '2026-12-01'
  AND created_at <  '2026-12-02';
`)}

Now the index can jump to the first matching row and stop at the last one. The half-open range also saves you from guessing the last microsecond of the day.`,
        up: ["daniel", "amara", "priya", "jonas"],
      },
    ],
  },
  {
    author: "sofia", hoursAgo: 28, tags: ["css"],
    title: "What is the simplest way to center a div in 2026?",
    content: `I find a lot of old answers with negative margins and \`transform: translate(-50%, -50%)\`. Is that still the way to go, or is there something simpler for centering a box both horizontally and vertically?`,
    up: ["luca", "mila", "jonas", "amara"],
    answers: [
      {
        author: "luca", hoursAgo: 27,
        content: `Two lines on the parent are enough:

${code("css", `
.parent {
  display: grid;
  place-items: center;
  min-height: 100vh; /* the parent needs a height */
}
`)}

The usual reason why vertical centering "doesn't work" is the last part. A parent is only as tall as its content by default, so there is no free space to center in.

If you only need horizontal centering for a block with a known width, \`margin-inline: auto\` is still the simplest option.`,
        up: ["sofia", "mila", "priya", "daniel", "amara"],
      },
    ],
  },
  {
    author: "jonas", hoursAgo: 39, tags: ["docker", "nodejs"],
    title: "Docker reinstalls all npm packages on every small code change",
    content: `Every build takes around three minutes, even when I only change one line. My Dockerfile:

${code("dockerfile", `
FROM node:22
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "server.js"]
`)}

How do I get Docker to keep the installed packages?`,
    up: ["tomasz", "priya"],
    answers: [
      {
        author: "tomasz", hoursAgo: 37,
        content: `Docker caches each instruction and throws away the cache from the first one whose input changed. \`COPY . .\` changes with every edit, so the \`npm ci\` after it always runs again.

Copy only the package files first:

${code("dockerfile", `
FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
CMD ["node", "server.js"]
`)}

Now \`npm ci\` only runs when your dependencies change. Also add a \`.dockerignore\` with \`node_modules\` and \`.git\`, so that they are not copied into the image.`,
        up: ["jonas", "priya", "daniel"],
      },
    ],
  },
  {
    author: "amara", hoursAgo: 51, tags: ["python"],
    title: "Why does my Python function remember values between calls?",
    content: `I expected a new list on every call, but the second call still contains the first item:

${code("python", `
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))  # ['a']
print(add_item("b"))  # ['a', 'b']  <- expected ['b']
`)}

Is this a bug?`,
    up: ["sofia", "daniel", "tomasz"],
    answers: [
      {
        author: "daniel", hoursAgo: 50,
        content: `It is documented behaviour, although it surprises nearly everyone once. Default values are created a single time, when Python runs the \`def\` line. Every call without the second argument then shares that one list.

The usual pattern is to use \`None\` and create the list inside:

${code("python", `
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
`)}

The same goes for dictionaries, sets and any other default that can be changed.`,
        up: ["amara", "sofia", "tomasz", "mila"],
      },
    ],
  },
  {
    author: "tomasz", hoursAgo: 66, tags: ["mongodb", "nodejs"],
    title: "Should I embed comments in a MongoDB document or use a separate collection?",
    content: `I am building a blog. Each post can have comments, and I am not sure how to model them:

1. an array of comments inside the post document
2. a \`comments\` collection with a \`postId\`

Most posts have fewer than 20 comments, but a few could get thousands. What would you choose?`,
    up: ["priya", "amara", "daniel", "sofia"],
    answers: [
      {
        author: "daniel", hoursAgo: 64,
        content: `Use a separate collection, because of those few popular posts. A document can't be larger than 16 MB, and long before that limit you would load thousands of comments just to show the first ten.

With an index, a separate collection gives you cheap pages of comments:

${code("js", `
db.comments.createIndex({ postId: 1, createdAt: -1 });

db.comments
  .find({ postId })
  .sort({ createdAt: -1 })
  .limit(20);
`)}

Embedding is a good choice when the list is small, has a natural limit and is always read together with its parent, for example the addresses of a customer.`,
        up: ["tomasz", "priya", "jonas"],
      },
      {
        author: "priya", hoursAgo: 60,
        content: `I agree with Daniel. If you show the number of comments in a list of posts, store a \`commentCount\` on the post and update it together with each new comment. That way you don't need to count them for every row.`,
        up: ["tomasz", "daniel"],
      },
    ],
  },
  {
    author: "mila", hoursAgo: 80, tags: ["typescript"],
    title: "What is the difference between unknown and any in TypeScript?",
    content: `Both seem to accept every value, so when would I use \`unknown\` over \`any\`? Our linter complains about \`any\`, but if I replace it with \`unknown\` I get errors everywhere.`,
    up: ["sofia", "priya", "tomasz"],
    answers: [
      {
        author: "priya", hoursAgo: 78,
        content: `Those errors are the point. \`any\` switches type checking off, while \`unknown\` says "I don't know what this is yet, so check before you use it".

${code("ts", `
function printLength(value: unknown) {
  // value.length would be an error here

  if (typeof value === "string") {
    console.log(value.length); // fine, it is a string now
  }
}
`)}

Use \`unknown\` for data from outside your code: API responses, \`JSON.parse\` or the error in a \`catch\` block. Then check it once at the border, by hand or with a library such as Zod, and work with proper types after that.`,
        up: ["mila", "sofia", "luca", "tomasz"],
      },
    ],
  },
  {
    author: "sofia", hoursAgo: 97, tags: ["git"],
    title: "I committed to main by mistake. How do I move the commit to a new branch?",
    content: `I made one commit on \`main\` that should have been on a feature branch. I have **not pushed** it yet. How do I move it without losing my work?`,
    up: ["jonas", "mila", "amara", "luca", "priya"],
    answers: [
      {
        author: "jonas", hoursAgo: 96,
        content: `Since nothing is pushed yet, three commands do it:

${code("bash", `
git branch my-feature      # keep the commit on a new branch
git reset --hard HEAD~1    # move main back by one commit
git switch my-feature      # continue there
`)}

Run \`git status\` first. \`reset --hard\` throws away uncommitted changes, so commit or stash those before you start.

If you ever reset too far, \`git reflog\` lists the previous positions and you can get the commit back from there.`,
        up: ["sofia", "mila", "priya", "daniel", "tomasz"],
      },
    ],
  },
  {
    author: "luca", hoursAgo: 118, tags: ["css", "accessibility"],
    title: "Is it OK to remove the focus outline from buttons?",
    content: `The design team wants the blue outline gone because it shows up after a mouse click. I remember that \`outline: none\` is bad for keyboard users. Is there a solution that works for both sides?`,
    up: ["mila", "sofia", "priya"],
    answers: [
      {
        author: "mila", hoursAgo: 116,
        content: `Yes, use \`:focus-visible\`. The browser then only shows the style when it makes sense, which is for keyboard navigation and normally not after a mouse click on a button:

${code("css", `
button:focus-visible {
  outline: 2px solid #0b5fe8;
  outline-offset: 2px;
}
`)}

Don't remove the outline without a replacement. People who navigate with the keyboard would no longer see where they are on the page.`,
        up: ["luca", "sofia", "jonas"],
      },
    ],
  },
  {
    author: "daniel", hoursAgo: 140, tags: ["javascript"],
    title: "How do I run several requests in parallel with async/await?",
    content: `This works, but it is slow because every request waits for the previous one:

${code("js", `
const user = await getUser(id);
const orders = await getOrders(id);
const invoices = await getInvoices(id);
`)}

None of them depends on the others. How do I start them at the same time?`,
    up: ["tomasz", "sofia", "amara"],
    answers: [
      {
        author: "tomasz", hoursAgo: 139,
        content: `Start all of them and wait once with \`Promise.all\`:

${code("js", `
const [user, orders, invoices] = await Promise.all([
  getUser(id),
  getOrders(id),
  getInvoices(id),
]);
`)}

The whole thing then takes about as long as the slowest request. If one of them fails, \`Promise.all\` rejects straight away. Use \`Promise.allSettled\` if you want to keep the results of the ones that worked.`,
        up: ["daniel", "sofia", "mila", "amara"],
      },
    ],
  },
  {
    author: "priya", hoursAgo: 8, tags: ["testing", "nextjs"],
    title: "How do you test pages that need a logged-in user?",
    content: `I want end-to-end tests for the account pages. Logging in through the form before every test works, but it makes the whole run slow.

How do you handle this in your projects? I use Playwright, but I am interested in the general approach too.`,
    up: ["jonas", "mila"],
    answers: [],
  },
  {
    author: "amara", hoursAgo: 15, tags: ["python", "docker"],
    title: "How can I make my Python Docker image smaller?",
    content: `My image for a small Flask API is more than 1 GB. I start from \`python:3.13\` and install about ten packages with \`pip\`.

What are the first things you would change? I would prefer to stay away from Alpine, because some of my packages need to be compiled there.`,
    up: ["jonas", "daniel"],
    answers: [],
  },
  {
    author: "luca", hoursAgo: 33, tags: ["react", "accessibility"],
    title: "Where should the focus go after a dialog closes?",
    content: `When a user opens a dialog with the keyboard and then closes it, the focus jumps to the top of the page. That is annoying in a long list.

Should it always return to the button that opened the dialog? And what if that button no longer exists, for example after deleting the item?`,
    up: ["mila", "sofia"],
    answers: [],
  },
];
