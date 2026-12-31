"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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
import { Textarea } from "@/components/ui/textarea";
import ROUTES from "@/constants/routes";
import { updateUser } from "@/lib/actions/user.action";
import { ProfileSchema } from "@/lib/validations";

const FIELDS = [
  {
    name: "name",
    label: "Full Name",
    placeholder: "Your name",
    required: true,
  },
  {
    name: "username",
    label: "Username",
    placeholder: "Your username",
    required: true,
  },
  {
    name: "portfolio",
    label: "Portfolio Link",
    placeholder: "https://example.com",
    required: false,
  },
  {
    name: "location",
    label: "Location",
    placeholder: "Where are you from?",
    required: false,
  },
  {
    name: "bio",
    label: "Bio",
    placeholder: "What's special about you?",
    required: false,
  },
] as const;

const inputClasses =
  "paragraph-regular light-border-2 background-light700_dark300 text-dark300_light700 no-focus min-h-[56px] border";

const ProfileForm = ({ user }: { user: User }) => {
  const router = useRouter();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof ProfileSchema>>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: user.name,
      username: user.username,
      portfolio: user.portfolio || "",
      location: user.location || "",
      bio: user.bio || "",
    },
  });

  const handleSubmit = (values: z.infer<typeof ProfileSchema>) => {
    startTransition(async () => {
      const result = await updateUser(values);

      if (!result.success) {
        toast.error("Failed to update your profile", {
          description: result.error?.message,
        });
        return;
      }

      // Puts the new name into the session, which the navbar uses.
      await update({});

      toast.success("Your profile has been updated");
      router.push(ROUTES.PROFILE(user._id));
      router.refresh();
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="mt-9 flex w-full flex-col gap-9"
      >
        {FIELDS.map(({ name, label, placeholder, required }) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="paragraph-semibold text-dark400_light800">
                  {label}
                  {required && <span className="text-red-500">*</span>}
                </FormLabel>
                <FormControl>
                  {name === "bio" ? (
                    <Textarea
                      rows={5}
                      placeholder={placeholder}
                      className={inputClasses}
                      {...field}
                    />
                  ) : (
                    <Input
                      placeholder={placeholder}
                      className={inputClasses}
                      {...field}
                    />
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isPending}
            className="primary-gradient w-fit cursor-pointer !text-light-900"
          >
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ProfileForm;
