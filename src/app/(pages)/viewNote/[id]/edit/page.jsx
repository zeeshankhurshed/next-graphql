'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_NOTE_BY_ID, UPDATE_NOTE } from '@/graphql/mutaion/note';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import z from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { use } from 'react';

// Zod schema for validation
const noteSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
});

export default function EditNotePage({ params: paramsPromise }) {
  const params = use(paramsPromise); // <-- unwrap the params
  const { id } = params;

  const router = useRouter();
  const [loadingUpdate, setLoadingUpdate] = useState(false);

  // Fetch the existing note
  const { data, loading, error } = useQuery(GET_NOTE_BY_ID, { variables: { id } });

  // Setup mutation
  const [updateNote] = useMutation(UPDATE_NOTE, {
    onCompleted: () => {
      toast.success('Note updated successfully');
      router.push(`/viewNote/${id}`);
    },
    onError: (err) => {
      toast.error('Update failed: ' + err.message);
    },
  });

  // React Hook Form
  const form = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      content: '',
    },
  });

  // Populate form with fetched note
  useEffect(() => {
    if (data?.note) {
      form.reset({
        title: data.note.title,
        content: data.note.content,
      });
    }
  }, [data, form]);

  const onSubmit = (values) => {
  const title = values.title || '';
  const content = values.content || '';

  if (!title || !content) {
    toast.error('Title and content are required');
    return;
  }

  setLoadingUpdate(true);
  updateNote({ variables: { id, title, content } });
  setLoadingUpdate(false);
};


  if (loading) return <p>Loading note...</p>;
  if (error) return <p className="text-red-500">Error: {error.message}</p>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
        <h2 className="mb-6 text-center text-3xl font-bold text-gray-900">
          Edit Note
        </h2>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {['title', 'content'].map((fieldName) => {
              const isTextarea = fieldName === 'content';
              return (
                <FormField
                  key={fieldName}
                  control={form.control}
                  name={fieldName}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium text-gray-700">{fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}</FormLabel>
                      <FormControl>
                        {isTextarea ? (
                          <textarea
                            {...field}
                            className="w-full h-32 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-blue-500 p-3"
                          />
                        ) : (
                          <Input
                            type="text"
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
              disabled={loadingUpdate}
            >
              {loadingUpdate ? 'Updating...' : 'Update Note'}
            </Button>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
