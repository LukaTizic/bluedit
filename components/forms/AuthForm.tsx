"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  DefaultValues,
  FieldValues,
  Path,
  SubmitHandler,
  useForm,
} from "react-hook-form";
import { z, ZodType } from "zod";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import ROUTES from "@/constants/routes";

interface AuthFormProps<T extends FieldValues> {
  schema: ZodType<T>;
  defaultValues: T;
  onSubmit: (data: T) => Promise<ActionResponse>;
  formType: "SIGN_IN" | "SIGN_UP";
}

const AuthForm = <T extends FieldValues>({
  schema,
  defaultValues,
  formType,
  onSubmit,
}: AuthFormProps<T>) => {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as DefaultValues<T>,
  });

  const handleSubmit: SubmitHandler<T> = async (data) => {
    const result = await onSubmit(data).catch((): ActionResponse => ({
      success: false,
      error: { message: "Something went wrong. Please try again." },
    }));

    if (result?.success) {
      // A full page load, because the session provider in the root layout only
      // reads the new session when it is rendered from scratch.
      window.location.assign(ROUTES.HOME);
    } else {
      toast.error(`${formType === "SIGN_IN" ? "Log in" : "Sign up"} failed`, {
        description: result?.error?.message,
      });
    }
  };

  const buttonText = formType === "SIGN_IN" ? "Log in" : "Sign up";

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="mt-7 space-y-5"
      >
        {Object.keys(defaultValues).map((field) => (
          <FormField
            key={field}
            control={form.control}
            name={field as Path<T>}
            render={({ field }) => (
              <FormItem className="flex w-full flex-col gap-1.5">
                <FormLabel className="body-medium text-dark300_light700">
                  {field.name === "email"
                    ? "Email"
                    : field.name.charAt(0).toUpperCase() + field.name.slice(1)}
                </FormLabel>
                <FormControl>
                  <Input
                    required
                    type={
                      field.name === "password"
                        ? "password"
                        : field.name === "email"
                          ? "email"
                          : "text"
                    }
                    autoComplete={
                      field.name === "password"
                        ? formType === "SIGN_IN"
                          ? "current-password"
                          : "new-password"
                        : field.name
                    }
                    {...field}
                    className="paragraph-regular background-light900_dark300 light-border-2 text-dark300_light700 no-focus min-h-11 rounded-lg border"
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        ))}

        <Button
          disabled={form.formState.isSubmitting}
          type="submit"
          className="primary-gradient paragraph-medium min-h-11 w-full cursor-pointer rounded-lg px-4"
        >
          {form.formState.isSubmitting
            ? formType === "SIGN_IN"
              ? "Logging in..."
              : "Signing up..."
            : buttonText}
        </Button>
        {formType === "SIGN_IN" ? (
          <p className="body-regular text-dark500_light700 text-center">
            Don&apos;t have an account?{" "}
            <Link
              href={ROUTES.SIGN_UP}
              className="body-semibold primary-text-gradient"
            >
              Sign up
            </Link>{" "}
          </p>
        ) : (
          <p className="body-regular text-dark500_light700 text-center">
            Already a member?{" "}
            <Link
              href={ROUTES.SIGN_IN}
              className="body-semibold primary-text-gradient "
            >
              Log in
            </Link>{" "}
          </p>
        )}
      </form>
    </Form>
  );
};

export default AuthForm;
