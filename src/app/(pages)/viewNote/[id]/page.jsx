'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, gql } from '@apollo/client/react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';
import { DELETE_NOTE, GET_NOTE_BY_ID } from '@/graphql/mutaion/note';
import { use } from 'react';

// Client-safe wrapper to unwrap params promise
export default function NoteDetailPage({ params: paramsPromise }) {
  const params = use(paramsPromise); // <-- unwrap the params
  const { id } = params;

  const router = useRouter();
  const [loadingDelete, setLoadingDelete] = useState(false);

  const { data, loading, error } = useQuery(GET_NOTE_BY_ID, {
    variables: { id },
  });

  const [deleteNote] = useMutation(DELETE_NOTE, {
    onCompleted: () => {
      toast.success('Note deleted successfully');
      router.push('/viewNote');
    },
    onError: (err) => {
      toast.error('Delete failed: ' + err.message);
    },
  });

 const handleDelete = () => {
  if (!id) return toast.error('Invalid note ID');

  setLoadingDelete(true);
  deleteNote({ variables: { id } });
};


  const handleUpdate = () => {
    router.push(`/viewNote/${id}/edit`);
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error.message}</p>;

  const note = data?.note;

  if (!note) return <p>No note found</p>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{note.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-2">{note.content}</p>
          <p className="text-sm text-gray-500">
            Created: {new Date(note.createdAt).toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">
            Updated: {new Date(note.updatedAt).toLocaleString()}
          </p>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button className='cursor-pointer' variant="destructive" onClick={handleDelete} disabled={loadingDelete}>
            {loadingDelete ? 'Deleting...' : 'Delete'}
          </Button>
          <Button className='cursor-pointer bg-green-500 text-white'  onClick={handleUpdate}>
            Update
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
