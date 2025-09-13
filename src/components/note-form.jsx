// components/NoteForm.jsx (Updated with session handling)
'use client';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from './ui/button';
import { client } from '@/lib/apolloClient';
import { useSession } from 'next-auth/react';
import { CREATE_NOTE } from '@/graphql/mutaion/note';

const noteSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  content: z.string().min(10, "Content must be at least 10 characters"),
});

export default function NoteForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  const form = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  // Redirect if not authenticated
  React.useEffect(() => {
    if (status === 'unauthenticated') {
      toast.error('Please sign in to create notes');
      router.push('/login');
    }
  }, [status, router]);

const onSubmit = async (data) => {
  if (!session) {
    toast.error("Please sign in first");
    router.push("/");
    return;
  }

  setLoading(true);
  try {
    const result = await client.mutate({
      mutation: CREATE_NOTE,
      variables: { title: data.title, content: data.content },
      // ❌ no need to pass context.headers
    });

    if (result?.data?.createNote) {
      toast.success("Note created successfully");
      router.push("/viewNote");
    } else {
      toast.error("Note creation failed");
    }
  } catch (error) {
    console.error("Mutation error:", error);

    if (
      error.message.includes("Not authenticated") ||
      error.message.includes("Authentication required")
    ) {
      toast.error("Please sign in to create notes");
      router.push("/login");
    } else {
      toast.error("Something went wrong: " + error.message);
    }
  } finally {
    setLoading(false);
  }
};

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-gray-100 text-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-gray-100 text-center">
          <p>Please sign in to create notes</p>
          <Button 
            onClick={() => router.push('/login')}
            className="mt-4"
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-900">
          Create a Note
        </h2>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {["title", "content"].map((fieldName) => {
              const label = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
              const isTextarea = fieldName === 'content';

              return (
                <FormField
                  key={fieldName}
                  control={form.control}
                  name={fieldName}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium text-gray-700">{label}</FormLabel>
                      <FormControl>
                        {isTextarea ? (
                          <textarea
                            placeholder={`Enter your ${label.toLowerCase()}`}
                            {...field}
                            className="w-full h-32 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-blue-500 p-3"
                          />
                        ) : (
                          <Input
                            type="text"
                            placeholder={`Enter your ${label.toLowerCase()}`}
                            {...field}
                            className="rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                          />
                        )}
                      </FormControl>
                      <FormMessage className="text-red-500 text-sm" />
                    </FormItem>
                  )}
                />
              );
            })}

            <Button
              type="submit"
              className="w-full rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all py-3"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Note"}
            </Button>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}