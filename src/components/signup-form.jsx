"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import Link from "next/link";

// shadcn/ui imports
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { client } from "@/lib/apolloClient";
import { SIGNUP_MUTATION } from "@/graphql/mutaion/user";



// Apollo Client + GraphQL



// ✅ Zod validation schema
const signupSchema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm Password must be at least 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export default function SignupForm() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const { data: res } = await client.mutate({
        mutation: SIGNUP_MUTATION,
        variables: {
          name: data.name,
          email: data.email,
          password: data.password,
        },
      });

      if (res.register) {
        toast.success("Signup successful 🎉");
        router.push("/login");
      }
    } catch (err) {
      console.error(err);
      toast.error("Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-900">
          Create an Account
        </h2>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {["name", "email", "password", "confirmPassword"].map((fieldName) => {
              const label = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
              const type = fieldName.includes("password") ? "password" : "text";

              return (
                <FormField
                  key={fieldName}
                  control={form.control}
                  name={fieldName}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium text-gray-700">{label}</FormLabel>
                      <FormControl>
                        <Input
                          type={type}
                          placeholder={`Enter your ${label.toLowerCase()}`}
                          {...field}
                          className="rounded-lg border-gray-300 focus:border-primary focus:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              );
            })}

            <Button
              type="submit"
              className="w-full rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-all"
              disabled={isLoading}
            >
              {isLoading ? "Signing up..." : "Sign Up"}
            </Button>
          </form>
        </Form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}


  //RESTAPI
//   const onSubmit = async (data) => {
//     setIsLoading(true);
//     try {
//       const res = await signup({
//         name: data.name,
//         email: data.email,
//         password: data.password,
//       });

//       if (res.success) {
//         toast.success("Signup successful 🎉");
//         router.push("/login");
//       } else {
//         toast.error(res.message || "Signup failed");
//       }
//     } catch (error) {
//       console.error(error);
//       toast.error("Something went wrong");
//     } finally {
//       setIsLoading(false);
//     }
//   };
