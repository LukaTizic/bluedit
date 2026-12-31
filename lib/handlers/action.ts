import { Session } from "next-auth";
import { ZodError, ZodSchema } from "zod";

import { auth } from "@/auth";

import {
  RequestError,
  UnauthorizedError,
  ValidationError,
} from "../http-errors";
import dbConnect from "../mongoose";

type ActionOptions<T> = {
  params?: T;
  schema?: ZodSchema<T>;
  authorize?: boolean;
};

// 1. Checking whether the schema and params are provided and validated.
// 2. Checking whether the user is authorized.
// 3. Connecting to the database.
// 4. Returning the validated params and session.

async function action<T>({
  params,
  schema,
  authorize = false,
}: ActionOptions<T>) {
  let validatedParams = params;

  if (schema) {
    try {
      validatedParams = schema.parse(params);
    } catch (error) {
      if (error instanceof ZodError) {
        return new ValidationError(
          error.flatten().fieldErrors as Record<string, string[]>
        );
      } else {
        return new Error("Schema validation failed.");
      }
    }
  }

  let session: Session | null = null;

  if (authorize) {
    session = await auth();

    if (!session) {
      return new UnauthorizedError();
    }
  }

  try {
    await dbConnect();
  } catch (error) {
    // The code tells a rejected login (8000 or 18) from a network problem. The
    // full message stays in the server logs, as it can contain the address.
    const { name, code } = error as { name?: string; code?: string | number };

    return new RequestError(
      503,
      `The database is not available (${[name, code].filter(Boolean).join(" ")})`
    );
  }

  return { params: validatedParams, session };
}

export default action;
