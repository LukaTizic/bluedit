// Fills the database with sample content, or removes it again.
//   npm run seed                 adds it, if it was never added before
//   npm run seed -- --force      adds it again after it was removed
//   npm run seed -- --remove     removes it, with everything attached to it
import mongoose from "mongoose";

import { questions, users } from "./demo-content.mjs";

const POST = 5;
const UPVOTE_RECEIVED = 10; // keep in line with lib/interactions.ts
const HOUR = 60 * 60 * 1000;

const uri = process.env.MONGODB_URI;
const has = (flag) => process.argv.includes(flag);

if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

const id = () => new mongoose.Types.ObjectId();

async function remove(db) {
  const demoUsers = await db
    .collection("users")
    .find({ isDemo: true })
    .toArray();
  const authors = { author: { $in: demoUsers.map((user) => user._id) } };

  const demoQuestions = await db
    .collection("questions")
    .find(authors)
    .toArray();
  const questionIds = demoQuestions.map((question) => question._id);

  // Includes answers of real users to sample questions: without the question
  // there is no page left to show them on.
  const answers = await db
    .collection("answers")
    .find({ $or: [authors, { question: { $in: questionIds } }] })
    .toArray();
  const targets = [...questionIds, ...answers.map((answer) => answer._id)];

  for (const answer of answers) {
    await db
      .collection("questions")
      .updateOne({ _id: answer.question }, { $inc: { answers: -1 } });
  }
  for (const question of demoQuestions) {
    await db
      .collection("tags")
      .updateMany({ _id: { $in: question.tags } }, { $inc: { questions: -1 } });
  }

  const byTarget = { actionId: { $in: targets } };
  const byQuestion = { question: { $in: questionIds } };

  await db.collection("votes").deleteMany({ $or: [byTarget, authors] });
  await db.collection("interactions").deleteMany(byTarget);
  await db.collection("collections").deleteMany(byQuestion);
  await db.collection("tagquestions").deleteMany(byQuestion);
  await db
    .collection("answers")
    .deleteMany({ _id: { $in: answers.map((answer) => answer._id) } });
  await db.collection("questions").deleteMany({ _id: { $in: questionIds } });
  await db.collection("users").deleteMany({ isDemo: true });

  return demoUsers.length;
}

async function add(db) {
  const now = Date.now();
  const at = (hoursAgo) => {
    const date = new Date(now - hoursAgo * HOUR);
    return { createdAt: date, updatedAt: date };
  };

  const userIds = Object.fromEntries(users.map(({ key }) => [key, id()]));
  const reputation = Object.fromEntries(users.map(({ key }) => [key, 0]));
  const votes = [];
  const docs = { questions: [], answers: [], tagquestions: [] };

  const vote = (voters, author, actionId, actionType) => {
    reputation[author] += POST + voters.length * UPVOTE_RECEIVED;
    for (const voter of voters) {
      votes.push({
        author: userIds[voter],
        actionId,
        actionType,
        voteType: "upvote",
        ...at(1),
      });
    }
  };

  // Everything below is inserted at the end, except for the tags. Those can
  // exist already, so they are looked up by name.
  for (const question of questions) {
    const questionId = id();
    const tags = [];

    for (const name of question.tags) {
      const tag = await db.collection("tags").findOneAndUpdate(
        { name },
        {
          $inc: { questions: 1 },
          $setOnInsert: at(question.hoursAgo),
        },
        { upsert: true, returnDocument: "after" }
      );
      tags.push(tag._id);
      docs.tagquestions.push({
        tag: tag._id,
        question: questionId,
        ...at(question.hoursAgo),
      });
    }

    docs.questions.push({
      _id: questionId,
      title: question.title,
      content: question.content,
      tags,
      author: userIds[question.author],
      views: question.up.length + question.answers.length,
      upvotes: question.up.length,
      downvotes: 0,
      answers: question.answers.length,
      ...at(question.hoursAgo),
    });
    vote(question.up, question.author, questionId, "question");

    for (const answer of question.answers) {
      const answerId = id();

      docs.answers.push({
        _id: answerId,
        author: userIds[answer.author],
        question: questionId,
        content: answer.content,
        upvotes: answer.up.length,
        downvotes: 0,
        ...at(answer.hoursAgo),
      });
      vote(answer.up, answer.author, answerId, "answer");
    }
  }

  await db.collection("users").insertMany(
    users.map(({ key, name, username, location, focus }) => ({
      _id: userIds[key],
      name,
      username,
      // .invalid can never be a real address, and without an account entry
      // nobody can sign in as one of these users.
      email: `${username}@bluedit.invalid`,
      bio: `${focus}\n\nThis is a sample profile that shows how Bluedit works.`,
      location,
      reputation: reputation[key],
      isDemo: true,
      ...at(24 * 7),
    }))
  );
  for (const [name, items] of Object.entries(docs)) {
    await db.collection(name).insertMany(items);
  }
  await db.collection("votes").insertMany(votes);
}

try {
  await mongoose.connect(uri, { dbName: "Bluedit" });
  const { db } = mongoose.connection;
  const marker = { _id: "demo-content" };

  if (has("--remove")) {
    console.log(`Removed ${await remove(db)} sample profiles and their posts`);
  } else {
    const wasAdded = await db.collection("seeds").findOne(marker);
    const exists = await db.collection("users").findOne({ isDemo: true });

    if (exists || (wasAdded && !has("--force"))) {
      console.log("The sample content was already added, nothing to do");
    } else {
      await db
        .collection("seeds")
        .updateOne(marker, { $set: { addedAt: new Date() } }, { upsert: true });
      await add(db);
      console.log(`Added ${questions.length} questions by sample profiles`);
    }
  }
} catch (error) {
  // Only the name: the message can contain the database address.
  console.error("Seeding failed:", error.name, error.code ?? "");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
